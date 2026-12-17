let handLandmarker = null, drawingUtils = null, HandLandmarkerClass = null;
let isDetecting = false, gestureMode = "IDLE", targetFingers = -1, targetLabel = "";
let lastVideoTime = -1, lastTimestamp = 0, heldGesture = -1, holdStart = 0, rafId = 0;

const HOLD_MS = 1000, EXERCISE_HOLD_MS = 2000;
const setStatus = msg => { if (typeof cameraStatus !== "undefined" && cameraStatus) cameraStatus.textContent = msg; };
const nextLabel = () => (typeof isLastQuestion === "function" && isLastQuestion()) ? "ดูผลคะแนน" : "ข้อต่อไป";
const poseName = n => n === 0 ? "กำมือ" : n === 4 ? "แบมือ" : `ชู ${n} นิ้ว`;

async function initHandLandmarker() {
    if (handLandmarker) return handLandmarker;
    setStatus("กำลังโหลด AI ตรวจจับมือ (รอ 2-3 วินาที)...");
    const { HandLandmarker, FilesetResolver, DrawingUtils } = await import(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs"
    );
    HandLandmarkerClass = HandLandmarker;
    drawingUtils = new DrawingUtils(canvasElement.getContext("2d"));
    const resolver = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );
    const make = delegate => HandLandmarker.createFromOptions(resolver, {
        baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
            delegate
        },
        runningMode: "VIDEO",
        numHands: 1
    });
    handLandmarker = await make("GPU").catch(() => make("CPU"));
    return handLandmarker;
}

const countRaisedFingers = lm => [[8, 6], [12, 10], [16, 14], [20, 18]].filter(([tip, pip]) => lm[tip].y < lm[pip].y).length;
const resetHold = () => { heldGesture = -1; holdStart = 0; if (typeof updateExerciseProgress === "function") updateExerciseProgress(0); };
const setGestureMode = mode => { gestureMode = mode; resetHold(); };
const setExerciseTarget = (count, label = "") => { targetFingers = count; targetLabel = label; setGestureMode("EXERCISE"); };

function trackHold(now, gesture, duration, onTick, onDone) {
    if (heldGesture !== gesture) { heldGesture = gesture; holdStart = now; return; }
    const elapsed = now - holdStart;
    onTick(Math.min(100, Math.round((elapsed / duration) * 100)));
    if (elapsed >= duration) { setGestureMode("IDLE"); onDone(); }
}

async function startHandDetection() {
    try {
        await initHandLandmarker();
        cancelAnimationFrame(rafId);
        isDetecting = true;
        lastVideoTime = -1;
        resetHold();
        if (gestureMode === "EXERCISE") setStatus(`ยกมือทำท่า "${targetLabel}" ค้างไว้ 2 วินาทีเพื่อผ่านด่าน`);
        else { gestureMode = "ANSWER"; setStatus("AI พร้อมแล้ว! ชู 1, 2 หรือ 3 นิ้วค้างไว้ 1 วินาที"); }
        rafId = requestAnimationFrame(detectHandsLoop);
    } catch (err) {
        console.error("MediaPipe Error:", err);
        setStatus(`โหลด AI ไม่สำเร็จ: ${err.message}`);
    }
}

function stopHandDetection() {
    isDetecting = false;
    cancelAnimationFrame(rafId);
    gestureMode = "IDLE";
    targetFingers = -1;
    targetLabel = "";
    resetHold();
}

function detectHandsLoop() {
    if (!isDetecting || !handLandmarker) return;

    if (videoElement.readyState >= 2 && videoElement.videoWidth > 0) {
        if (canvasElement.width !== videoElement.videoWidth || canvasElement.height !== videoElement.videoHeight) {
            canvasElement.width = videoElement.videoWidth;
            canvasElement.height = videoElement.videoHeight;
        }
        if (videoElement.currentTime !== lastVideoTime) {
            lastVideoTime = videoElement.currentTime;
            const now = Math.max(performance.now(), lastTimestamp + 1);
            lastTimestamp = now;

            const results = handLandmarker.detectForVideo(videoElement, now);
            const ctx = canvasElement.getContext("2d");
            ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);

            if (results.landmarks?.length) {
                const lm = results.landmarks[0];
                drawingUtils.drawConnectors(lm, HandLandmarkerClass.HAND_CONNECTIONS, { color: "#00FF00", lineWidth: 4 });
                drawingUtils.drawLandmarks(lm, { color: "#FF0000", lineWidth: 2, radius: 5 });
                const fingers = countRaisedFingers(lm);

                if (gestureMode === "EXERCISE") {
                    if (fingers === targetFingers) {
                        trackHold(now, fingers, EXERCISE_HOLD_MS,
                            pct => { if (typeof updateExerciseProgress === "function") updateExerciseProgress(pct); setStatus(`ท่าถูกต้อง! ค้าง "${targetLabel}" ไว้ (${pct}%)`); },
                            () => { if (typeof updateExerciseProgress === "function") updateExerciseProgress(100); if (typeof handleExerciseComplete === "function") handleExerciseComplete(); }
                        );
                    } else { resetHold(); setStatus(`ต้องทำท่า: "${targetLabel}" (ตอนนี้คุณทำ: ${poseName(fingers)})`); }
                } else if (gestureMode === "ANSWER") {
                    if (fingers >= 1 && fingers <= 3) {
                        trackHold(now, fingers, HOLD_MS,
                            pct => setStatus(`เห็นมือแล้ว! ชู ${fingers} นิ้ว — ยืนยันคำตอบ ${pct}%`),
                            () => handleGestureAnswer(fingers)
                        );
                    } else { resetHold(); setStatus(`เห็นมือแล้ว! (นับได้ ${fingers} นิ้ว — กรุณาชู 1, 2 หรือ 3 นิ้ว)`); }
                } else if (gestureMode === "NEXT") {
                    if (fingers === 0) {
                        trackHold(now, 0, HOLD_MS,
                            pct => setStatus(`ตรวจพบ: กำมือ! กำลังไป${nextLabel()} ${pct}%`),
                            () => nextQuestion()
                        );
                    } else { resetHold(); setStatus(`กำมือ (0 นิ้ว) ค้างไว้ 1 วินาที เพื่อไป${nextLabel()}`); }
                }
            } else {
                resetHold();
                if (gestureMode === "EXERCISE") setStatus(`ยกมือขึ้นกล้อง แล้วทำท่า "${targetLabel}" เพื่อผ่านด่าน`);
                else if (gestureMode === "ANSWER") setStatus("ยังไม่เห็นมือ — ยกมือให้อยู่กลางกล้อง");
                else if (gestureMode === "NEXT") setStatus(`ยกมือแล้วกำมือค้างไว้ 1 วินาที เพื่อไป${nextLabel()}`);
            }
        }
    }
    rafId = requestAnimationFrame(detectHandsLoop);
}