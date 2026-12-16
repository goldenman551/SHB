const videoElement = document.getElementById("webcam");
const canvasElement = document.getElementById("output-canvas");
const cameraStatus = document.getElementById("camera-status");
let currentStream = null;

async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        cameraStatus.textContent = "เบราว์เซอร์นี้ไม่รองรับการใช้กล้อง";
        return;
    }

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const videoConstraints = isMobile ? { facingMode: "user" } : true;

    try {
        cameraStatus.textContent = "กำลังเปิดกล้อง...";
        currentStream = await navigator.mediaDevices.getUserMedia({
            video: videoConstraints,
            audio: false
        });
        videoElement.srcObject = currentStream;
        await videoElement.play();

        await startHandDetection();
    } catch (error) {
        console.error("Camera Error:", error);
        cameraStatus.textContent = `เปิดกล้องไม่ได้: ${error.message}`;
    }
}

function stopCamera() {
    stopHandDetection();

    if (canvasElement) {
        const ctx = canvasElement.getContext("2d");
        ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    }

    if (currentStream) {
        currentStream.getTracks().forEach(function(track) {
            track.stop();
        });
        currentStream = null;
        videoElement.srcObject = null;
    }
}