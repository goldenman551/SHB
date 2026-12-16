function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateChoices(correctAnswer) {
    const choicesSet = new Set([correctAnswer]);
    const offsets = [-5, -3, -2, -1, 1, 2, 3, 4, 5, 10];

    while (choicesSet.size < 3) {
        const offset = offsets[Math.floor(Math.random() * offsets.length)];
        const wrongAnswer = correctAnswer + offset;

        // ป้องกันคำตอบติดลบและไม่ให้ซ้ำกับคำตอบจริง
        if (wrongAnswer >= 0 && wrongAnswer !== correctAnswer) {
            choicesSet.add(wrongAnswer);
        }
    }

    // สลับตำแหน่งตัวเลือกทั้ง 3 ข้อ (1, 2, 3 นิ้ว)
    const choices = Array.from(choicesSet);
    for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
    }

    return choices;
}

function createSingleMathQuestion(id) {
    const types = ["add", "sub", "mul", "div", "mixed"];
    const type = types[Math.floor(Math.random() * types.length)];

    let question = "";
    let answer = 0;

    if (type === "add") {
        // การบวก: เลข 2 หลักไม่เกิน 30
        const a = randomInt(5, 30);
        const b = randomInt(3, 25);
        question = `${a} + ${b} = ?`;
        answer = a + b;
    } else if (type === "sub") {
        // การลบ: ตั้งให้ตัวตั้งมากกว่าตัวลบเสมอ (ไม่ติดลบ)
        const a = randomInt(12, 45);
        const b = randomInt(3, a - 1);
        question = `${a} - ${b} = ?`;
        answer = a - b;
    } else if (type === "mul") {
        // การคูณ: แม่สูตรคูณ 2 ถึง 12
        const a = randomInt(2, 12);
        const b = randomInt(2, 9);
        question = `${a} × ${b} = ?`;
        answer = a * b;
    } else if (type === "div") {
        // การหาร: คูณย้อนกลับเพื่อให้หารลงตัวเสมอ
        const divisor = randomInt(2, 9);
        const quotient = randomInt(2, 10);
        const dividend = divisor * quotient;
        question = `${dividend} ÷ ${divisor} = ?`;
        answer = quotient;
    } else {
        // คำนวณ 2 ขั้นตอน: ฝึกความจำระยะสั้น (บวกแล้วลบ)
        const a = randomInt(8, 20);
        const b = randomInt(4, 15);
        const c = randomInt(2, a + b - 1);
        question = `${a} + ${b} - ${c} = ?`;
        answer = a + b - c;
    }

    return {
        id: id,
        question: question,
        choices: generateChoices(answer),
        answer: answer
    };
}

function generateMathQuestions(totalQuestions = 5) {
    const generated = [];
    const usedQuestions = new Set();

    while (generated.length < totalQuestions) {
        const item = createSingleMathQuestion(generated.length + 1);

        // ป้องกันโจทย์ซ้ำกันในรอบเดียวกัน
        if (!usedQuestions.has(item.question)) {
            usedQuestions.add(item.question);
            generated.push(item);
        }
    }

    return generated;
}