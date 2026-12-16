// --- เชื่อมการทำงานของปุ่มการ์ดเมนู 4 อัน ---
const cardHand = document.getElementById("card-hand");
const cardBrain = document.getElementById("card-brain");
const cardStats = document.getElementById("card-stats");
const cardGuide = document.getElementById("card-guide");

const infoModal = document.getElementById("info-modal");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const closeModalBtn = document.getElementById("close-modal-btn");

if (cardHand) cardHand.addEventListener("click", startQuiz);
if (cardBrain) cardBrain.addEventListener("click", startQuiz);

if (cardGuide) {
    cardGuide.addEventListener("click", function() {
        modalTitle.textContent = "วิธีใช้งานด้วยท่าทางมือ";
        modalBody.innerHTML = `
            <p><strong>1. ตอบคำถาม:</strong> ชู 1, 2 หรือ 3 นิ้ว (นิ้วชี้ / กลาง / นาง) ค้างไว้ 1 วินาที เพื่อเลือกตัวเลือกที่ 1, 2 หรือ 3</p>
            <p style="margin-top:8px;"><strong>2. ไปข้อถัดไป:</strong> เมื่อเฉลยขึ้นแล้ว ให้ <strong>กำมือ (0 นิ้ว)</strong> ค้างไว้ 1 วินาที เพื่อเปลี่ยนข้ออัตโนมัติ</p>
            <p style="margin-top:8px;"><strong>3. สัมผัสหน้าจอ:</strong> สามารถกดปุ่มบนหน้าจอโดยตรงได้ทุกเมื่อ</p>
        `;
        infoModal.hidden = false;
    });
}

if (cardStats) {
    cardStats.addEventListener("click", function() {
        const history = JSON.parse(localStorage.getItem("shb_history") || "[]");
        modalTitle.textContent = "ประวัติพัฒนาการ";
        if (history.length === 0) {
            modalBody.innerHTML = "<p>ยังไม่มีประวัติการฝึก ลองกด <strong>เริ่มฝึก</strong> เพื่อบันทึกสถิติครั้งแรกได้เลย!</p>";
        } else {
            modalBody.innerHTML = history.slice(-5).reverse().map(function(item) {
                return `<p>• ${item.date} — ได้ <strong>${item.score}/${item.total}</strong> คะแนน</p>`;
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

// บันทึกคะแนนอัตโนมัติเมื่อจบครบทุกข้อ
const originalNextQuestion = nextQuestion;
nextQuestion = function() {
    if (currentQuestionIndex + 1 >= quizQuestions.length) {
        const history = JSON.parse(localStorage.getItem("shb_history") || "[]");
        const now = new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
        history.push({ date: now, score: score, total: quizQuestions.length });
        localStorage.setItem("shb_history", JSON.stringify(history));
    }
    originalNextQuestion();
};