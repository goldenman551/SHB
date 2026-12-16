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

let score = 0;
let currentQuestionIndex = 0;
let quizQuestions = [];

function shuffleQuestions(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function isLastQuestion() {
    return currentQuestionIndex >= quizQuestions.length - 1;
}

function showPage(page) {
    homePage.classList.remove("active");
    quizPage.classList.remove("active");
    resultPage.classList.remove("active");

    page.classList.add("active");
}

function startQuiz() {
    score = 0;
    currentQuestionIndex = 0;
    quizQuestions = generateMathQuestions(20);

    showPage(quizPage);
    showQuestion();
    startCamera();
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
        stopCamera();
        scoreText.textContent =
            `คะแนนของคุณ: ${score}/${quizQuestions.length}`;

        showPage(resultPage);
    }
}

startBtn.addEventListener("click", startQuiz);
nextBtn.addEventListener("click", nextQuestion);

backBtn.addEventListener("click", function() {
    stopCamera();
    showPage(homePage);
});

homeBtn.addEventListener("click", function() {
    showPage(homePage);
});