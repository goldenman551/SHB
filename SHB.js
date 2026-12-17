const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzObd9gOEcXI35zMKFFDlFTxIuMyF05vZ7Jc8Fq3RZwV0ugo4X69zrUj5srmBHJEIX8/exec";
const DEFAULT_USER = "ผู้ฝึกทั่วไป";

const $ = id => document.getElementById(id);
const on = (id, ev, fn) => $(id)?.addEventListener(ev, fn);
const store = {
    get: (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch { return def; } },
    set: (k, v) => localStorage.setItem(k, JSON.stringify(v))
};

// ตารางท่าพื้นฐานและลำดับ 10 ด่าน (แก้ข้อความท่าเดียวมีผลทุกด่าน)
const POSES = {
    4: ["🖐️", "แบมือ (กางทุกนิ้ว)", "หันฝ่ามือเข้าหากล้อง กางนิ้วทั้ง 5 ออกให้สุด ค้างไว้ 2 วินาที"],
    0: ["✊", "กำมือ (พับทุกนิ้ว)", "พับนิ้วทุกนิ้วเข้าหาฝ่ามือแล้วกำให้แน่น ค้างไว้ 2 วินาที"],
    1: ["☝️", "ชู 1 นิ้ว", "เหยียดนิ้วชี้ขึ้นตรง พับนิ้วอื่นเก็บไว้ ค้างไว้ 2 วินาที"],
    2: ["✌️", "ชู 2 นิ้ว", "ชูนิ้วชี้และนิ้วกลางเป็นรูปตัว V ค้างไว้ 2 วินาที"],
    3: ["🤟", "ชู 3 นิ้ว", "เหยียดนิ้วชี้ กลาง นางขึ้นพร้อมกัน ค้างไว้ 2 วินาที"]
};

const HAND_SEQUENCE = [
    [4, "แบมือเหยียดนิ้วให้สุด"],
    [0, "กำมือให้แน่น"],
    [1, "ชู 1 นิ้ว (นิ้วชี้)"],
    [2, "ชู 2 นิ้ว (นิ้วชี้และนิ้วกลาง)"],
    [3, "ชู 3 นิ้ว (ชี้ กลาง นาง)"],
    [4, "แบมือคลายกล้ามเนื้อ"],
    [0, "กำมือสลับเกร็งข้อนิ้ว"],
    [2, "ชู 2 นิ้วค้างทรงตัว"],
    [4, "แบมือเหยียดตรงอีกครั้ง"],
    [0, "กำมือปิดท้ายการบริหาร"]
];

let mode = "BRAIN", score = 0, index = 0, questions = [], doneHands = 0, timer = null, chart = null;

// ==========================================
// จัดการโปรไฟล์และประวัติแบบ Client-side
// ==========================================
const getUser = () => localStorage.getItem("shb_current_user") || DEFAULT_USER;
const getProfiles = () => store.get("shb_user_profiles", {});
const getHistory = () => store.get("shb_history", []).map(h => ({ ...h, traineeName: h.traineeName || DEFAULT_USER }));

function setUser(name, email) {
    const clean = (name || "").trim() || DEFAULT_USER;
    localStorage.setItem("shb_current_user", clean);
    const profiles = getProfiles();
    profiles[clean] = { email: email !== undefined ? email.trim() : (profiles[clean]?.email || "") };
    store.set("shb_user_profiles", profiles);
    if ($("current-user-label")) $("current-user-label").textContent = clean;
    return clean;
}

const isLastQuestion = () => index >= questions.length - 1;
const clearTimer = () => { if (timer) { clearTimeout(timer); timer = null; } };
const showPage = id => ["home-page", "quiz-page", "result-page"].forEach(p => $(p)?.classList.toggle("active", p === id));
const updateExerciseProgress = pct => { if ($("exercise-progress-bar")) $("exercise-progress-bar").style.width = `${pct}%`; };

// ==========================================
// ควบคุมโหมดฝึกสมอง (20 ข้อ) และฝึกกล้ามเนื้อมือ (10 ด่าน)
// ==========================================
function startMode(nextMode) {
    clearTimer();
    mode = nextMode;
    index = score = doneHands = 0;
    const isHand = mode === "HAND";
    if (!isHand) questions = generateMathQuestions(20);

    if ($("exercise-guide-box")) $("exercise-guide-box").hidden = !isHand;
    const choicesEl = document.querySelector(".choices");
    if (choicesEl) choicesEl.style.display = isHand ? "none" : "flex";

    showPage("quiz-page");
    isHand ? showExercise() : showQuestion();
    if (typeof startCamera === "function") startCamera();
}

function showQuestion() {
    const q = questions[index];
    const choicesEl = document.querySelector(".choices");
    $("question-text").textContent = `ข้อ ${index + 1}/${questions.length} (${q.level}) : ${q.question}`;
    $("feedback").textContent = "";
    choicesEl.innerHTML = "";
    Object.assign($("next-btn"), { hidden: true, disabled: true });

    q.choices.forEach((choice, i) => {
        choicesEl.appendChild(Object.assign(document.createElement("button"), {
            className: "choice-btn",
            textContent: `${i + 1}. ${choice}`,
            onclick: () => checkAnswer(choice)
        }));
    });

    if (typeof setGestureMode === "function") {
        setGestureMode("ANSWER");
        if (typeof cameraStatus !== "undefined" && cameraStatus) cameraStatus.textContent = "พร้อมแล้ว! ชู 1, 2 หรือ 3 นิ้วค้างไว้ 1 วินาที";
    }
}

function handleGestureAnswer(finger) {
    if (mode !== "BRAIN") return;
    const val = questions[index]?.choices[finger - 1];
    if (val !== undefined) checkAnswer(val);
}

function checkAnswer(selected) {
    if (!$("next-btn").hidden) return; // กันกดหรือตรวจจับซ้ำในข้อเดียวกัน
    const q = questions[index];
    document.querySelectorAll(".choice-btn").forEach(b => (b.disabled = true));
    const ok = selected === q.answer;
    if (ok) score++;
    $("feedback").textContent = ok ? "ตอบถูกต้อง!" : `ยังไม่ถูกต้อง (เฉลยคือ ${q.answer})`;

    const label = isLastQuestion() ? "ดูผลคะแนน" : "ข้อต่อไป";
    Object.assign($("next-btn"), { hidden: false, disabled: false, textContent: label });
    if (typeof setGestureMode === "function") {
        setGestureMode("NEXT");
        if (typeof cameraStatus !== "undefined" && cameraStatus) cameraStatus.textContent = `กำมือ (0 นิ้ว) ค้างไว้ 1 วินาที เพื่อไป${label}`;
    }
}

function showExercise() {
    const [target, title] = HAND_SEQUENCE[index];
    const [emoji, targetName, instruction] = POSES[target];
    $("question-text").textContent = `ด่านที่ ${index + 1}/${HAND_SEQUENCE.length}: ${title}`;
    $("exercise-emoji").textContent = emoji;
    $("exercise-instruction").textContent = instruction;
    $("feedback").textContent = "";
    updateExerciseProgress(0);
    Object.assign($("next-btn"), { hidden: false, disabled: false, textContent: "ข้ามด่านนี้" });
    if (typeof setExerciseTarget === "function") setExerciseTarget(target, targetName);
}

function handleExerciseComplete() {
    if (mode !== "HAND" || timer) return; // กันนับผ่านด่านซ้ำ
    doneHands++;
    $("feedback").textContent = "ผ่านด่าน! เยี่ยมมาก กำลังไปด่านถัดไป...";
    $("next-btn").disabled = true;
    timer = setTimeout(advance, 1200);
}

function advance() {
    clearTimer();
    index++;
    const isHand = mode === "HAND";
    const total = isHand ? HAND_SEQUENCE.length : questions.length;
    if (index < total) return isHand ? showExercise() : showQuestion();
    if (typeof stopCamera === "function") stopCamera();
    const achieved = isHand ? doneHands : score;
    const label = isHand ? "ฝึกกล้ามเนื้อมือ" : "ฝึกสมองและสมาธิ";
    const detail = isHand ? `ผ่านครบ ${achieved}/${total} ด่าน` : `${achieved}/${total} คะแนน`;
    finishSession(label, achieved, total, detail);
}

function nextQuestion() { advance(); } // คงชื่อฟังก์ชันเดิมไว้ให้ handRecognition.js เรียกใช้

// ==========================================
// บันทึกสถิติ กราฟรายบุคคล และส่ง Google Sheets
// ==========================================
function finishSession(modeLabel, achieved, total, detail) {
    const user = getUser();
    const accuracy = Math.round((achieved / total) * 100);
    const history = getHistory();
    const prev = history.filter(h => h.traineeName === user && h.mode === modeLabel && typeof h.accuracy === "number");
    let trend = "เป็นการบันทึกสถิติครั้งแรกของโหมดนี้";

    if (prev.length) {
        const avg = Math.round(prev.reduce((s, h) => s + h.accuracy, 0) / prev.length);
        const diff = accuracy - avg;
        trend = diff > 0 ? `ดีขึ้นกว่าค่าเฉลี่ยเดิม +${diff}% (เฉลี่ยเดิม ${avg}%)`
              : diff < 0 ? `ต่ำกว่าค่าเฉลี่ยเดิม ${Math.abs(diff)}% (เฉลี่ยเดิม ${avg}%)`
              : `รักษามาตรฐานคงที่เท่าค่าเฉลี่ยเดิม (${avg}%)`;
    }

    const date = new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    history.push({ traineeName: user, date, mode: modeLabel, score: achieved, total, accuracy, detail });
    store.set("shb_history", history);

    $("score-text").textContent = `คุณ${user} — ${modeLabel}: ${detail} (${accuracy}%)`;
    showPage("result-page");
    syncSheet({ play_date: date, trainee_name: user, mode_name: modeLabel, score_detail: detail, achieved, total, accuracy, trend_text: trend, to_email: getProfiles()[user]?.email || "" });
}

function syncSheet(payload) {
    const status = $("email-status");
    const { trainee_name: user, to_email: email } = payload;
    if (!GOOGLE_SCRIPT_URL) { if (status) status.textContent = `บันทึกกราฟของ "${user}" ลงเครื่องเรียบร้อยแล้ว`; return; }
    if (status) status.textContent = `กำลังบันทึกข้อมูลของ "${user}" ลง Google Sheets...`;

    fetch(GOOGLE_SCRIPT_URL, {
        method: "POST", mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
    })
    .then(() => { if (status) status.textContent = `✅ บันทึกสถิติของ "${user}" ลงเครื่องและ Google Sheets${email ? ` และส่งเมลไปที่ ${email}` : ""} แล้ว`; })
    .catch(() => { if (status) status.textContent = `✅ บันทึกกราฟของ "${user}" ลงเครื่องแล้ว (ออฟไลน์)`; });
}

function loadDashboard(user) {
    const list = getHistory().filter(h => h.traineeName === user);
    const valid = list.filter(h => typeof h.accuracy === "number");
    $("stat-total-sessions").textContent = `${list.length} ครั้ง`;
    $("stat-avg-accuracy").textContent = `${valid.length ? Math.round(valid.reduce((s, i) => s + i.accuracy, 0) / valid.length) : 0}%`;
    $("trainee-name-input").value = user;
    $("caregiver-email-input").value = getProfiles()[user]?.email || "";

    const canvas = $("stats-chart");
    if (canvas && typeof Chart !== "undefined") {
        chart?.destroy();
        const recent = list.slice(-7);
        chart = new Chart(canvas, {
            type: "line",
            data: {
                labels: recent.length ? recent.map(h => h.date) : ["ยังไม่มีข้อมูล"],
                datasets: [{
                    label: `ความแม่นยำของ ${user} (%)`,
                    data: recent.length ? recent.map(h => typeof h.accuracy === "number" ? h.accuracy : (h.total ? Math.round((h.score / h.total) * 100) : 100)) : [0],
                    borderColor: "#2c5e4f", backgroundColor: "rgba(44, 94, 79, 0.15)",
                    borderWidth: 3, pointBackgroundColor: "#b08d57", pointRadius: 5, tension: 0.3, fill: true
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: 100 } }, plugins: { legend: { display: false } } }
        });
    }

    const body = $("modal-body");
    body.innerHTML = "";
    if (!list.length) {
        body.textContent = `ยังไม่มีประวัติการฝึกของ ${user} ในเครื่องนี้`;
    } else {
        list.slice(-5).reverse().forEach(h => {
            const p = document.createElement("p");
            p.style.marginBottom = "6px";
            p.append(`• ${h.date} — `, Object.assign(document.createElement("strong"), {
                textContent: `${h.mode ? `[${h.mode}] ` : ""}${h.detail || `${h.score}/${h.total} คะแนน`}`
            }));
            body.appendChild(p);
        });
    }
}

function openStats(focusInput = false) {
    const active = getUser();
    const users = [...new Set([active, ...Object.keys(getProfiles()), ...getHistory().map(h => h.traineeName)])];
    $("modal-title").textContent = "สถิติพัฒนาการ (แยกรายบุคคล)";
    $("config-feedback").textContent = "";
    $("stats-dashboard").hidden = false;

    const sel = $("user-filter-select");
    sel.innerHTML = "";
    users.forEach(u => sel.add(new Option(u === active ? `${u} (กำลังใช้งาน)` : u, u, false, u === active)));
    loadDashboard(active);
    $("info-modal").hidden = false;
    if (focusInput) { $("trainee-name-input").focus(); $("trainee-name-input").select(); }
}

// ==========================================
// ผูก Event ปุ่มทั้งหมด
// ==========================================
on("start-btn", "click", () => startMode("BRAIN"));
on("card-brain", "click", () => startMode("BRAIN"));
on("card-hand", "click", () => startMode("HAND"));
on("switch-user-btn", "click", () => openStats(true));
on("card-stats", "click", () => openStats(false));
on("next-btn", "click", advance);
on("back-btn", "click", () => { clearTimer(); if (typeof stopCamera === "function") stopCamera(); showPage("home-page"); });
on("home-btn", "click", () => showPage("home-page"));
on("close-modal-btn", "click", () => ($("info-modal").hidden = true));

on("user-filter-select", "change", e => {
    const name = setUser(e.target.value);
    $("config-feedback").textContent = `สลับผู้ฝึกปัจจุบันเป็น "${name}" แล้ว`;
    loadDashboard(name);
});

on("save-email-btn", "click", () => {
    const email = $("caregiver-email-input").value.trim();
    if (email && !email.includes("@")) {
        $("config-feedback").textContent = "รูปแบบอีเมลไม่ถูกต้อง (หรือเว้นว่างไว้หากไม่ต้องการส่งเมล)";
        return;
    }
    const name = setUser($("trainee-name-input").value, email);
    openStats(false);
    $("config-feedback").textContent = `✅ ตั้งค่าผู้ฝึกเป็น "${name}" เรียบร้อย (ข้อมูลใหม่จะแยกเก็บเป็นของคนนี้)`;
});

on("delete-user-stats-btn", "click", () => {
    const target = $("user-filter-select").value || getUser();
    store.set("shb_history", getHistory().filter(h => h.traineeName !== target));
    loadDashboard(target);
    $("config-feedback").textContent = `ล้างประวัติในเครื่องของ "${target}" เรียบร้อยแล้ว`;
});

on("card-guide", "click", () => {
    $("stats-dashboard").hidden = true;
    $("modal-title").textContent = "วิธีใช้งานทั้ง 2 โหมด";
    $("modal-body").innerHTML = `
        <p><strong>1. เลือกชื่อผู้ฝึกก่อนเริ่ม:</strong> กดปุ่ม <strong>เปลี่ยนผู้ฝึก</strong> ด้านบน เพื่อแยกกราฟคะแนนแต่ละคน</p>
        <p style="margin-top:10px;"><strong>2. ฝึกกล้ามเนื้อมือ (10 ด่าน):</strong> ทำท่าตามคำแนะนำค้างไว้ 2 วินาทีจนแถบสีเขียวเต็ม</p>
        <p style="margin-top:10px;"><strong>3. ฝึกสมองและสมาธิ (20 ข้อ):</strong> ชู 1–3 นิ้วค้าง 1 วินาทีเพื่อตอบ และกำมือค้าง 1 วินาทีเพื่อไปข้อถัดไป</p>`;
    $("info-modal").hidden = false;
});

setUser(getUser());