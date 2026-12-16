let handLandmarker = null;
let drawingUtils = null;
let HandLandmarkerClass = null;

let isDetecting = false;
let gestureMode = "IDLE"; // "IDLE" | "ANSWER" | "NEXT"
let lastVideoTime = -1;
let lastTimestamp = 0;

let heldGesture = -1; // ใช้ -1 แทนค่าว่าง เพื่อไม่ให้ชนกับเลข 0 (กำมือ)
let holdStartTime = 0;
const HOLD_DURATION_MS = 1000;

async function initHandLandmarker() {
    if (handLandmarker) return handLandmarker;

    cameraStatus.textContent = "กำลังโหลด AI ตรวจจับมือ (รอ 2-3 วินาที)...";
    const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
    const { HandLandmarker, FilesetResolver, DrawingUtils } = vision;
    HandLandmarkerClass = HandLandmarker;

    const canvasCtx = canvasElement.getContext("2d");
    drawingUtils = new DrawingUtils(canvasCtx);

    const filesetResolver = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    try {
        handLandmarker = await HandLandmarker.createFromOptions(filesetResolver, {
            baseOptions: {
                modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
                delegate: "GPU"
            },
            runningMode: "VIDEO",
            numHands: 1
        });
    } catch (e) {
        handLandmarker = await HandLandmarker.createFromOptions(filesetResolver, {
            baseOptions: {
                modelAssetPath: "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
                delegate: "CPU"
            },
            runningMode: "VIDEO",
            numHands: 1
        });
    }

    return handLandmarker;
}

function countRaisedFingers(landmarks) {
    // เทียบปลายนิ้ว (8, 12, 16, 20) กับข้อกลางนิ้ว (6, 10, 14, 18)
    // ถ้ากำมือ นิ้วทั้ง 4 จะพับลง ทำให้ได้ค่าเป็น 0
    const fingerTips = [8, 12, 16, 20];
    const fingerPips = [6, 10, 14, 18];
    let count = 0;

    for (let i = 0; i < fingerTips.length; i++) {
        if (landmarks[fingerTips[i]].y < landmarks[fingerPips[i]].y) {
            count++;
        }
    }
    return count;
}

function resetGestureHold() {
    heldGesture = -1;
    holdStartTime = 0;
}

function setGestureMode(mode) {
    gestureMode = mode;
    resetGestureHold();
}

async function startHandDetection() {
    try {
        await initHandLandmarker();
        isDetecting = true;
        gestureMode = "ANSWER";
        lastVideoTime = -1;
        resetGestureHold();
        cameraStatus.textContent = "AI พร้อมแล้ว! ชู 1, 2 หรือ 3 นิ้วค้างไว้ 1 วินาที";
        requestAnimationFrame(detectHandsLoop);
    } catch (error) {
        console.error("MediaPipe Error:", error);
        cameraStatus.textContent = `โหลด AI ไม่สำเร็จ: ${error.message}`;
    }
}

function stopHandDetection() {
    isDetecting = false;
    gestureMode = "IDLE";
    resetGestureHold();
}

function detectHandsLoop() {
    if (!isDetecting) return;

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
            const canvasCtx = canvasElement.getContext("2d");
            canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

            if (results.landmarks && results.landmarks.length > 0) {
                const landmarks = results.landmarks[0];

                // วาดเส้นโครงมือสีเขียว และจุดข้อต่อสีแดง
                drawingUtils.drawConnectors(landmarks, HandLandmarkerClass.HAND_CONNECTIONS, {
                    color: "#00FF00",
                    lineWidth: 4
                });
                drawingUtils.drawLandmarks(landmarks, {
                    color: "#FF0000",
                    lineWidth: 2,
                    radius: 5
                });

                const fingerCount = countRaisedFingers(landmarks);

                // โหมดที่ 1: รอชู 1-3 นิ้วเพื่อเลือกคำตอบ
                if (gestureMode === "ANSWER") {
                    if (fingerCount >= 1 && fingerCount <= 3) {
                        if (fingerCount === heldGesture) {
                            const elapsed = now - holdStartTime;
                            const percent = Math.min(100, Math.round((elapsed / HOLD_DURATION_MS) * 100));
                            cameraStatus.textContent = `เห็นมือแล้ว! ชู ${fingerCount} นิ้ว — ยืนยันคำตอบ ${percent}%`;

                            if (elapsed >= HOLD_DURATION_MS) {
                                setGestureMode("IDLE");
                                handleGestureAnswer(fingerCount);
                            }
                        } else {
                            heldGesture = fingerCount;
                            holdStartTime = now;
                        }
                    } else {
                        resetGestureHold();
                        cameraStatus.textContent = `เห็นมือแล้ว! (นับได้ ${fingerCount} นิ้ว — กรุณาชู 1, 2 หรือ 3 นิ้ว)`;
                    }
                }
                // โหมดที่ 2: ตอบเสร็จแล้ว รอกำมือ (0 นิ้ว) เพื่อไปข้อถัดไป
                else if (gestureMode === "NEXT") {
                    const nextLabel = (typeof isLastQuestion === "function" && isLastQuestion())
                        ? "ดูผลคะแนน"
                        : "ข้อต่อไป";

                    if (fingerCount === 0) {
                        if (heldGesture === 0) {
                            const elapsed = now - holdStartTime;
                            const percent = Math.min(100, Math.round((elapsed / HOLD_DURATION_MS) * 100));
                            cameraStatus.textContent = `ตรวจพบ: กำมือ! กำลังไป${nextLabel} ${percent}%`;

                            if (elapsed >= HOLD_DURATION_MS) {
                                setGestureMode("IDLE");
                                nextQuestion();
                            }
                        } else {
                            heldGesture = 0;
                            holdStartTime = now;
                        }
                    } else {
                        resetGestureHold();
                        cameraStatus.textContent = `กำมือ (เก็บนิ้วทั้งหมด) ค้างไว้ 1 วินาที เพื่อไป${nextLabel}`;
                    }
                }
            } else {
                resetGestureHold();
                if (gestureMode === "ANSWER") {
                    cameraStatus.textContent = "ยังไม่เห็นมือ — ยกมือให้อยู่กลางกล้อง";
                } else if (gestureMode === "NEXT") {
                    const nextLabel = (typeof isLastQuestion === "function" && isLastQuestion())
                        ? "ดูผลคะแนน"
                        : "ข้อต่อไป";
                    cameraStatus.textContent = `ยกมือแล้วกำมือค้างไว้ 1 วินาที เพื่อไป${nextLabel}`;
                }
            }
        }
    }

    requestAnimationFrame(detectHandsLoop);
}