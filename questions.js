const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

function makeChoices(answer) {
    const set = new Set([answer]);
    const offsets = [-10, -4, -3, -2, -1, 1, 2, 3, 4, 10];
    while (set.size < 3) {
        const wrong = answer + pick(offsets);
        if (wrong >= 0) set.add(wrong);
    }
    const arr = [...set];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = rand(0, i);
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function makeQuestion(id, total) {
    const p = id / total;
    let level, q, ans, a, b, c;

    if (p <= 0.25) {
        level = "ระดับ 1: เริ่มต้น";
        if (Math.random() < 0.5) { a = rand(2, 12); b = rand(2, 12); q = `${a} + ${b}`; ans = a + b; }
        else { a = rand(8, 20); b = rand(2, a - 1); q = `${a} - ${b}`; ans = a - b; }
    } else if (p <= 0.5) {
        level = "ระดับ 2: พื้นฐาน";
        const t = pick(["add", "sub", "mul"]);
        if (t === "add") { a = rand(15, 45); b = rand(12, 35); q = `${a} + ${b}`; ans = a + b; }
        else if (t === "sub") { a = rand(25, 60); b = rand(10, a - 5); q = `${a} - ${b}`; ans = a - b; }
        else { a = rand(2, 6); b = rand(2, 9); q = `${a} × ${b}`; ans = a * b; }
    } else if (p <= 0.75) {
        level = "ระดับ 3: ปานกลาง";
        const t = pick(["mul", "div", "add"]);
        if (t === "mul") { a = rand(6, 12); b = rand(4, 12); q = `${a} × ${b}`; ans = a * b; }
        else if (t === "div") { b = rand(3, 9); ans = rand(4, 12); q = `${b * ans} ÷ ${b}`; }
        else { a = rand(35, 75); b = rand(25, 65); q = `${a} + ${b}`; ans = a + b; }
    } else {
        level = "ระดับ 4: ท้าทาย";
        const t = pick(["mix", "mulAdd", "mulSub"]);
        if (t === "mix") { a = rand(15, 35); b = rand(10, 25); c = rand(5, a + b - 2); q = `${a} + ${b} - ${c}`; ans = a + b - c; }
        else if (t === "mulAdd") { a = rand(3, 9); b = rand(3, 8); c = rand(2, 15); q = `(${a} × ${b}) + ${c}`; ans = a * b + c; }
        else { a = rand(4, 9); b = rand(4, 9); c = rand(2, a * b - 2); q = `(${a} × ${b}) - ${c}`; ans = a * b - c; }
    }
    return { id, level, question: `${q} = ?`, choices: makeChoices(ans), answer: ans };
}

function generateMathQuestions(total = 20) {
    const out = [], used = new Set();
    while (out.length < total) {
        const item = makeQuestion(out.length + 1, total);
        if (!used.has(item.question)) { used.add(item.question); out.push(item); }
    }
    return out;
}