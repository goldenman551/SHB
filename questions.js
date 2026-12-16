function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateChoices(correctAnswer) {
    const choicesSet = new Set([correctAnswer]);
    const offsets = [-10, -4, -3, -2, -1, 1, 2, 3, 4, 10];

    while (choicesSet.size < 3) {
        const offset = offsets[Math.floor(Math.random() * offsets.length)];
        const wrongAnswer = correctAnswer + offset;

        if (wrongAnswer >= 0 && wrongAnswer !== correctAnswer) {
            choicesSet.add(wrongAnswer);
        }
    }

    const choices = Array.from(choicesSet);
    for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
    }

    return choices;
}

function createSingleMathQuestion(questionNumber, totalQuestions) {
    const progress = questionNumber / totalQuestions;
    let level = "";
    let question = "";
    let answer = 0;

    // ระดับ 1: ข้อ 1 - 5 (บวก/ลบเลขง่าย)
    if (progress <= 0.25) {
        level = "ระดับ 1: เริ่มต้น";
        const type = Math.random() < 0.5 ? "add" : "sub";

        if (type === "add") {
            const a = randomInt(2, 12);
            const b = randomInt(2, 12);
            question = `${a} + ${b} = ?`;
            answer = a + b;
        } else {
            const a = randomInt(8, 20);
            const b = randomInt(2, a - 1);
            question = `${a} - ${b} = ?`;
            answer = a - b;
        }
    }
    // ระดับ 2: ข้อ 6 - 10 (บวก/ลบเลขสองหลัก + คูณแม่ 2-6)
    else if (progress <= 0.50) {
        level = "ระดับ 2: พื้นฐาน";
        const types = ["add", "sub", "mul"];
        const type = types[Math.floor(Math.random() * types.length)];

        if (type === "add") {
            const a = randomInt(15, 45);
            const b = randomInt(12, 35);
            question = `${a} + ${b} = ?`;
            answer = a + b;
        } else if (type === "sub") {
            const a = randomInt(25, 60);
            const b = randomInt(10, a - 5);
            question = `${a} - ${b} = ?`;
            answer = a - b;
        } else {
            const a = randomInt(2, 6);
            const b = randomInt(2, 9);
            question = `${a} × ${b} = ?`;
            answer = a * b;
        }
    }
    // ระดับ 3: ข้อ 11 - 15 (คูณแม่ 6-12 + หารลงตัว + บวกเลขหลักสิบสูง)
    else if (progress <= 0.75) {
        level = "ระดับ 3: ปานกลาง";
        const types = ["mul", "div", "add_large"];
        const type = types[Math.floor(Math.random() * types.length)];

        if (type === "mul") {
            const a = randomInt(6, 12);
            const b = randomInt(4, 12);
            question = `${a} × ${b} = ?`;
            answer = a * b;
        } else if (type === "div") {
            const divisor = randomInt(3, 9);
            const quotient = randomInt(4, 12);
            const dividend = divisor * quotient;
            question = `${dividend} ÷ ${divisor} = ?`;
            answer = quotient;
        } else {
            const a = randomInt(35, 75);
            const b = randomInt(25, 65);
            question = `${a} + ${b} = ?`;
            answer = a + b;
        }
    }
    // ระดับ 4: ข้อ 16 - 20 (โจทย์ระคน 2 ขั้นตอน)
    else {
        level = "ระดับ 4: ท้าทาย";
        const types = ["add_sub", "mul_add", "mul_sub"];
        const type = types[Math.floor(Math.random() * types.length)];

        if (type === "add_sub") {
            const a = randomInt(15, 35);
            const b = randomInt(10, 25);
            const c = randomInt(5, a + b - 2);
            question = `${a} + ${b} - ${c} = ?`;
            answer = a + b - c;
        } else if (type === "mul_add") {
            const a = randomInt(3, 9);
            const b = randomInt(3, 8);
            const c = randomInt(2, 15);
            question = `(${a} × ${b}) + ${c} = ?`;
            answer = (a * b) + c;
        } else {
            const a = randomInt(4, 9);
            const b = randomInt(4, 9);
            const c = randomInt(2, (a * b) - 2);
            question = `(${a} × ${b}) - ${c} = ?`;
            answer = (a * b) - c;
        }
    }

    return {
        id: questionNumber,
        level: level,
        question: question,
        choices: generateChoices(answer),
        answer: answer
    };
}

function generateMathQuestions(totalQuestions = 20) {
    const generated = [];
    const usedQuestions = new Set();

    while (generated.length < totalQuestions) {
        const questionNumber = generated.length + 1;
        const item = createSingleMathQuestion(questionNumber, totalQuestions);

        if (!usedQuestions.has(item.question)) {
            usedQuestions.add(item.question);
            generated.push(item);
        }
    }

    return generated;
}