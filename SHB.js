const homePage = document.getElementById("home-page");
const quizPage = document.getElementById("quiz-page");
const resultPage = document.getElementById("result-page");

const startBtn = document.getElementById("start-btn");
const backBtn = document.getElementById("back-btn");
const homeBtn = document.getElementById("home-btn");
const nextBtn = document.getElementById("next-btn");

const questionText = document.getElementById("question-text");
const choicesContainer = document.querySelector(".choices");
const feedback = document.getElementById("feedback");
const scoreText = document.getElementById("score-text");

const exerciseGuideBox = document.getElementById("exercise-guide-box");
const exerciseEmoji = document.getElementById("exercise-emoji");
const exerciseInstruction = document.getElementById("exercise-instruction");
const exerciseProgressBar = document.getElementById("exercise-progress-bar");

const cardHand = document.getElementById("card-hand");
const cardBrain = document.getElementById("card-brain");
const cardStats = document.getElementById("card-stats");
const cardGuide = document.getElementById("card-guide");

const infoModal = document.getElementById("info-modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const closeModalBtn = document.getElementById("close-modal-btn");

// ชุดด่านบริหารกล้ามเนื้อมือ 10 ด่าน พร้อมคำอธิบายวิธีทำมือเพื่อผ่านด่าน
const handExercises = [
    {
        emoji: "🖐️",
        title: "แบมือเหยียดนิ้วให้สุด",
        targetName: "แบมือ (กางทุกนิ้ว)",
        instruction: "หันฝ่ามือเข้าหากล้อง แล้วกางนิ้วทั้ง 5 ออกให้กว้างและเหยียดตรงที่สุด ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 4
    },
    {
        emoji: "✊",
        title: "กำมือให้แน่น",
        targetName: "กำมือ (พับทุกนิ้ว)",
        instruction: "พับนิ้วทุกนิ้วเข้าหาฝ่ามือแล้วกำให้แน่น ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 0
    },
    {
        emoji: "☝️",
        title: "ชู 1 นิ้ว (นิ้วชี้)",
        targetName: "ชู 1 นิ้ว",
        instruction: "เหยียดนิ้วชี้ขึ้นตรงเพียงนิ้วเดียว ส่วนนิ้วอื่นพับเก็บไว้ ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 1
    },
    {
        emoji: "✌️",
        title: "ชู 2 นิ้ว (นิ้วชี้และนิ้วกลาง)",
        targetName: "ชู 2 นิ้ว",
        instruction: "ชูนิ้วชี้และนิ้วกลางแยกออกจากกันเป็นรูปตัว V ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 2
    },
    {
        emoji: "🤟",
        title: "ชู 3 นิ้ว (ชี้ กลาง นาง)",
        targetName: "ชู 3 นิ้ว",
        instruction: "เหยียดนิ้วชี้ นิ้วกลาง และนิ้วนางขึ้นพร้อมกัน ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 3
    },
    {
        emoji: "🖐️",
        title: "แบมือคลายกล้ามเนื้อ",
        targetName: "แบมือ (กางทุกนิ้ว)",
        instruction: "ค่อยๆ กางนิ้วทุกนิ้วออกให้ตึงเพื่อยืดเส้นเอ็น ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 4
    },
    {
        emoji: "✊",
        title: "กำมือสลับเกร็งข้อนิ้ว",
        targetName: "กำมือ (พับทุกนิ้ว)",
        instruction: "กำมือให้แน่นเพื่อกระตุ้นการไหลเวียนเลือด ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 0
    },
    {
        emoji: "✌️",
        title: "ชู 2 นิ้วค้างทรงตัว",
        targetName: "ชู 2 นิ้ว",
        instruction: "ชูนิ้วชี้และนิ้วกลางให้นิ่งที่สุดไม่สั่น ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 2
    },
    {
        emoji: "🖐️",
        title: "แบมือเหยียดตรงอีกครั้ง",
        targetName: "แบมือ (กางทุกนิ้ว)",
        instruction: "กางนิ้วทั้ง 5 ออกให้สุดหันฝ่ามือเข้าหากล้อง ค้างไว้ 2 วินาทีเพื่อผ่านด่าน",
        targetFingers: 4
    },
    {
        emoji: "✊",
        title: "กำมือปิดท้ายการบริหาร",
        targetName: "กำมือ (พับทุกนิ้ว)",
        instruction: "กำมือให้แน่นเป็นด่านสุดท้าย ค้างไว้ 2 วินาทีเพื่อผ่านด่านและจบการฝึก",
        targetFingers: 0
    }
];

let currentMode = "BRAIN"; // "BRAIN" | "HAND"
let score = 0;
let currentQuestionIndex = 0;
let quizQuestions = [];

let currentExerciseIndex = 0;
let completedExercises = 0;
let exerciseTimer = null;

function isLastQuestion() {
    return currentQuestionIndex >= quizQuestions.length - 1;
}

function showPage(page) {
    homePage.classList.remove("active");
    quizPage.classList.remove("active");
    resultPage.classList.remove("active");
    page.classList.add("active");
}

function clearExerciseTimer() {
    if (exerciseTimer) {
        clearTimeout(exerciseTimer);
        exerciseTimer = null;
    }
}

function updateExerciseProgress(percent) {
    if (exerciseProgressBar) {
        exerciseProgressBar.style.width = `${percent}%`;
    }
}

// ==========================================
// โหมดที่ 1: ฝึกสมองและสมาธิ (คณิตศาสตร์ 20 ข้อ)
// ==========================================
function startBrainQuiz() {
    clearExerciseTimer();
    currentMode = "BRAIN";
    score = 0;
    currentQuestionIndex = 0;
    quizQuestions = generateMathQuestions(20);

    if (exerciseGuideBox) exerciseGuideBox.hidden = true;
    choicesContainer.style.display = "flex";

    showPage(quizPage);
    showQuestion();

    if (typeof startCamera === "function") {
        startCamera();
    }
}

function showQuestion() {
    const currentQuestion = quizQuestions[currentQuestionIndex];

    questionText.textContent =
        `ข้อ ${currentQuestionIndex + 1}/${quizQuestions.length} (${currentQuestion.level}) : ${currentQuestion.question}`;

    choicesContainer.innerHTML = "";
    feedback.textContent = "";

    nextBtn.hidden = true;
    nextBtn.disabled = true;

    currentQuestion.choices.forEach(function(choice, index) {
        const button = document.createElement("button");
        button.classList.add("choice-btn");
        button.textContent = `${index + 1}. ${choice}`;

        button.addEventListener("click", function() {
            checkAnswer(choice);
        });

        choicesContainer.appendChild(button);
    });

    if (typeof setGestureMode === "function") {
        setGestureMode("ANSWER");
        cameraStatus.textContent = "พร้อมแล้ว! ชู 1, 2 หรือ 3 นิ้วค้างไว้ 1 วินาที";
    }
}

function handleGestureAnswer(fingerNumber) {
    if (currentMode !== "BRAIN") return;

    const currentQuestion = quizQuestions[currentQuestionIndex];
    const selectedChoice = currentQuestion.choices[fingerNumber - 1];

    if (selectedChoice !== undefined) {
        checkAnswer(selectedChoice);
    }
}

function checkAnswer(selectedAnswer) {
    const currentQuestion = quizQuestions[currentQuestionIndex];
    const buttons = document.querySelectorAll(".choice-btn");

    buttons.forEach(function(button) {
        button.disabled = true;
    });

    if (selectedAnswer === currentQuestion.answer) {
        score++;
        feedback.textContent = "ตอบถูกต้อง!";
    } else {
        feedback.textContent = `ยังไม่ถูกต้อง (เฉลยคือ ${currentQuestion.answer})`;
    }

    const nextLabel = isLastQuestion() ? "ดูผลคะแนน" : "ข้อต่อไป";
    nextBtn.hidden = false;
    nextBtn.disabled = false;
    nextBtn.textContent = nextLabel;

    if (typeof setGestureMode === "function") {
        setGestureMode("NEXT");
        cameraStatus.textContent = `กำมือ (0 นิ้ว) ค้างไว้ 1 วินาที เพื่อไป${nextLabel}`;
    }
}

function nextQuestion() {
    currentQuestionIndex++;

    if (currentQuestionIndex < quizQuestions.length) {
        showQuestion();
    } else {
        if (typeof stopCamera === "function") {
            stopCamera();
        }
        saveHistory("ฝึกสมองและสมาธิ", `${score}/${quizQuestions.length} คะแนน`);
        scoreText.textContent = `คะแนนฝึกสมองของคุณ: ${score}/${quizQuestions.length}`;
        showPage(resultPage);
    }
}

// ==========================================
// โหมดที่ 2: ฝึกกล้ามเนื้อมือ (กายภาพบำบัด 10 ด่าน)
// ==========================================
function startHandExercise() {
    clearExerciseTimer();
    currentMode = "HAND";
    currentExerciseIndex = 0;
    completedExercises = 0;

    choicesContainer.innerHTML = "";
    choicesContainer.style.display = "none";
    if (exerciseGuideBox) exerciseGuideBox.hidden = false;

    showPage(quizPage);
    showHandExercise();

    if (typeof startCamera === "function") {
        startCamera();
    }
}

function showHandExercise() {
    const exercise = handExercises[currentExerciseIndex];

    questionText.textContent =
        `ด่านที่ ${currentExerciseIndex + 1}/${handExercises.length}: ${exercise.title}`;
    exerciseEmoji.textContent = exercise.emoji;
    exerciseInstruction.textContent = exercise.instruction;
    feedback.textContent = "";
    updateExerciseProgress(0);

    nextBtn.hidden = false;
    nextBtn.disabled = false;
    nextBtn.textContent = "ข้ามด่านนี้";

    if (typeof setExerciseTarget === "function") {
        setExerciseTarget(exercise.targetFingers, exercise.targetName);
    }
}

function handleExerciseComplete() {
    if (currentMode !== "HAND") return;

    completedExercises++;
    feedback.textContent = "ผ่านด่าน! เยี่ยมมาก กำลังไปด่านถัดไป...";
    nextBtn.disabled = true;

    exerciseTimer = setTimeout(function() {
        nextHandExercise();
    }, 1200);
}

function nextHandExercise() {
    clearExerciseTimer();
    currentExerciseIndex++;

    if (currentExerciseIndex < handExercises.length) {
        showHandExercise();
    } else {
        if (typeof stopCamera === "function") {
            stopCamera();
        }
        saveHistory("ฝึกกล้ามเนื้อมือ", `ผ่านครบ ${completedExercises}/${handExercises.length} ด่าน`);
        scoreText.textContent = `บริหารกล้ามเนื้อมือผ่านครบ ${completedExercises}/${handExercises.length} ด่าน!`;
        showPage(resultPage);
    }
}

// ==========================================
// บันทึกประวัติและควบคุมปุ่มทั้งหมด
// ==========================================
function saveHistory(modeLabel, resultDetail) {
    const history = JSON.parse(localStorage.getItem("shb_history") || "[]");
    const now = new Date().toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
    });
    history.push({ date: now, mode: modeLabel, detail: resultDetail });
    localStorage.setItem("shb_history", JSON.stringify(history));
}

if (startBtn) startBtn.addEventListener("click", startBrainQuiz);
if (cardBrain) cardBrain.addEventListener("click", startBrainQuiz);
if (cardHand) cardHand.addEventListener("click", startHandExercise);

if (nextBtn) {
    nextBtn.addEventListener("click", function() {
        if (currentMode === "HAND") {
            nextHandExercise();
        } else {
            nextQuestion();
        }
    });
}

if (backBtn) {
    backBtn.addEventListener("click", function() {
        clearExerciseTimer();
        if (typeof stopCamera === "function") stopCamera();
        showPage(homePage);
    });
}

if (homeBtn) {
    homeBtn.addEventListener("click", function() {
        showPage(homePage);
    });
}

if (cardGuide) {
    cardGuide.addEventListener("click", function() {
        modalTitle.textContent = "วิธีใช้งานทั้ง 2 โหมด";
        modalBody.innerHTML = `
            <p><strong>1. ฝึกกล้ามเนื้อมือ (10 ด่าน):</strong> อ่านคำแนะนำท่ามือบนหน้าจอ แล้วทำท่าตามค้างไว้ 2 วินาทีจนแถบสีเขียวเต็มเพื่อผ่านด่าน</p>
            <p style="margin-top:10px;"><strong>2. ฝึกสมองและสมาธิ (20 ข้อ):</strong> ชู 1, 2 หรือ 3 นิ้วค้างไว้ 1 วินาทีเพื่อตอบคำถาม แล้วกำมือค้าง 1 วินาทีเพื่อไปข้อถัดไป</p>
        `;
        infoModal.hidden = false;
    });
}

if (cardStats) {
    cardStats.addEventListener("click", function() {
        const history = JSON.parse(localStorage.getItem("shb_history") || "[]");
        modalTitle.textContent = "ประวัติพัฒนาการ";
        if (history.length === 0) {
            modalBody.innerHTML = "<p>ยังไม่มีประวัติการฝึก ลองเลือกเมนูฝึกสมองหรือฝึกกล้ามเนื้อมือได้เลย!</p>";
        } else {
            modalBody.innerHTML = history.slice(-6).reverse().map(function(item) {
                const modeText = item.mode ? `[${item.mode}] ` : "";
                const detailText = item.detail ? item.detail : `${item.score}/${item.total} คะแนน`;
                return `<p style="margin-bottom:6px;">• ${item.date} — <strong>${modeText}${detailText}</strong></p>`;
            }).join("");
        }
        infoModal.hidden = false;
    });
}

if (closeModalBtn) {
    closeModalBtn.addEventListener("click", function() {
        infoModal.hidden = true;
    });
}