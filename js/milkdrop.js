
// [p2 音樂頁專用] 載入 Butterchurn MilkDrop、合成示範音效，並同步管理前景與背景畫布。
// 所有元素 ID 都對應 p2.html；改名時兩個檔案必須同時更新。
const BUTTERCHURN_URL = "https://esm.sh/butterchurn@2.6.7";
const PRESETS_URL = "https://esm.sh/butterchurn-presets@2.4.7";
// 限制前景和背景的繪製頻率，降低長時間播放時的效能負擔。
const VISUALIZER_FRAME_INTERVAL = 1000 / 30;
const BACKGROUND_FRAME_INTERVAL = 1000 / 15;

// 這些元素 ID 對應 p2.html；若改 ID，必須同步修改這裡。
const canvas = document.getElementById("milkdropCanvas");
const backgroundCanvas = document.getElementById("milkdropBackgroundCanvas");
const backgroundContext = backgroundCanvas?.getContext("2d", { alpha: false });
const statusText = document.getElementById("milkdropStatus");

const playButton = document.getElementById("milkdropPlay");
const stopButton = document.getElementById("milkdropStop");
const nextButton = document.getElementById("milkdropNext");

let visualizer = null;
let initializationPromise = null;
let presets = {};
let presetNames = [];

let audioContext = null;
let masterGain = null;
let soundNodes = [];

let animationFrame = null;
let isPlaying = false;
let lastBackgroundDraw = 0;

let demoTimer = null;
let demoStep = 0;

// 將初始化、播放和錯誤狀態顯示在播放器畫面下方。
function setStatus(message) {
    if (statusText) statusText.textContent = message;
}

// 以 CSS 實際尺寸乘上裝置像素比設定畫布解析度，並限制最大像素比以控制效能。
function getCanvasSize() {
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    return {
        width: Math.max(1, Math.round(rect.width * pixelRatio)),
        height: Math.max(1, Math.round(rect.height * pixelRatio))
    };
}

// 背景取樣畫布使用視窗尺寸的四分之一，作為低解析度的裝飾背景。
function resizeBackgroundCanvas() {
    if (!backgroundCanvas || !backgroundContext) return;

    const scale = 0.25;
    const width = Math.max(1, Math.round(window.innerWidth * scale));
    const height = Math.max(1, Math.round(window.innerHeight * scale));

    if (backgroundCanvas.width === width && backgroundCanvas.height === height) return;

    backgroundCanvas.width = width;
    backgroundCanvas.height = height;
    lastBackgroundDraw = 0;
}

// 將主 MilkDrop 畫面等比例裁切後複製至背景畫布，避免畫面被拉伸。
function updateBackgroundCanvas() {
    if (!backgroundCanvas || !backgroundContext || !canvas?.width || !canvas.height) return;

    const now = performance.now();
    if (now - lastBackgroundDraw < BACKGROUND_FRAME_INTERVAL) return;
    lastBackgroundDraw = now;

    const sourceRatio = canvas.width / canvas.height;
    const destinationRatio = backgroundCanvas.width / backgroundCanvas.height;
    let sourceX = 0;
    let sourceY = 0;
    let sourceWidth = canvas.width;
    let sourceHeight = canvas.height;

    if (sourceRatio > destinationRatio) {
        sourceWidth = canvas.height * destinationRatio;
        sourceX = (canvas.width - sourceWidth) / 2;
    } else {
        sourceHeight = canvas.width / destinationRatio;
        sourceY = (canvas.height - sourceHeight) / 2;
    }

    backgroundContext.drawImage(
        canvas,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        backgroundCanvas.width,
        backgroundCanvas.height
    );
}

/* =====================================
   01. LOAD MILKDROP
===================================== */

function initializeMilkDrop() {
    if (visualizer) return Promise.resolve(true);
    if (initializationPromise) return initializationPromise;

    initializationPromise = loadMilkDrop().finally(() => {
        initializationPromise = null;
    });
    return initializationPromise;
}

async function loadMilkDrop() {

    setStatus("LOADING MILKDROP...");

    try {
        const [butterchurnModule, presetModule] =
            await Promise.all([
                import(BUTTERCHURN_URL),
                import(PRESETS_URL)
            ]);

        const butterchurn =
            butterchurnModule.default || butterchurnModule;

        const presetAPI =
            presetModule.default || presetModule;

        if (typeof butterchurn.createVisualizer !== "function") {
            throw new Error("Butterchurn API not found");
        }

        if (typeof presetAPI.getPresets !== "function") {
            throw new Error("MilkDrop presets not found");
        }

        presets = presetAPI.getPresets();
        presetNames = Object.keys(presets);

        if (!presetNames.length) {
            throw new Error("No presets available");
        }

        audioContext = new (
            window.AudioContext ||
            window.webkitAudioContext
        )();

        masterGain = audioContext.createGain();
        masterGain.gain.value = 0.0001;
        masterGain.connect(audioContext.destination);

        const size = getCanvasSize();
        if (!size) throw new Error("MilkDrop canvas is unavailable");

        resizeBackgroundCanvas();
        canvas.width = size.width;
        canvas.height = size.height;

        visualizer = butterchurn.createVisualizer(audioContext, canvas, {
            ...size,
            pixelRatio: 1,
            textureRatio: 1
        });
        visualizer.connectAudio(masterGain);

        changePreset();
        startRendering();

        setStatus("MILKDROP READY - VISUALIZER PLAYING");

        return true;

    } catch (error) {
        console.error("MilkDrop loading error:", error);
        setStatus("MILKDROP LOAD ERROR - CHECK INTERNET / WEBGL");
        return false;
    }
}

/* =====================================
   02. CHANGE VISUAL PRESET
===================================== */

function changePreset() {
    if (!visualizer || !presetNames.length) return;

    const randomIndex = Math.floor(
        Math.random() * presetNames.length
    );

    const presetName = presetNames[randomIndex];

    visualizer.loadPreset(
        presets[presetName],
        2.5
    );

    visualizer.render();
    updateBackgroundCanvas();
    setStatus("MILKDROP : " + presetName);
}

/* =====================================
   03. ORIGINAL SYNTHESIZED DEMO SOUND
   No MP3 required
===================================== */

function createOriginalAudio() {
    if (!audioContext || !masterGain) return;

    stopOriginalAudio();

    const now = audioContext.currentTime;

    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(0.65, now + 0.5);

    // 1. 復古電子和弦
    const chordNotes = [220, 261.63, 329.63, 392];

    chordNotes.forEach((frequency, index) => {
        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();

        osc.type = index % 2 === 0 ? "sine" : "triangle";
        osc.frequency.value = frequency;

        gain.gain.value = 0.055;

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start();

        soundNodes.push(osc, gain);
    });

    // 2. 低音
    const bass = audioContext.createOscillator();
    const bassGain = audioContext.createGain();

    bass.type = "triangle";
    bass.frequency.value = 55;
    bassGain.gain.value = 0.18;

    bass.connect(bassGain);
    bassGain.connect(masterGain);

    bass.start();

    soundNodes.push(bass, bassGain);

    // 3. 旋律琶音
    const melody = audioContext.createOscillator();
    const melodyGain = audioContext.createGain();

    melody.type = "triangle";
    melodyGain.gain.value = 0;

    melody.connect(melodyGain);
    melodyGain.connect(masterGain);

    melody.start();

    soundNodes.push(melody, melodyGain);

    const notes = [
        523.25, 659.25, 783.99, 659.25,
        587.33, 698.46, 880.00, 698.46,
        523.25, 659.25, 783.99, 1046.50,
        880.00, 783.99, 659.25, 523.25
    ];

    demoStep = 0;

    demoTimer = setInterval(() => {
        if (!audioContext || audioContext.state !== "running") return;

        const time = audioContext.currentTime;
        const frequency = notes[demoStep % notes.length];

        melody.frequency.setTargetAtTime(frequency, time, 0.015);

        melodyGain.gain.cancelScheduledValues(time);
        melodyGain.gain.setValueAtTime(0, time);
        melodyGain.gain.linearRampToValueAtTime(0.14, time + 0.04);
        melodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

        demoStep++;
    }, 400);

    isPlaying = true;

    setStatus("PLAYING : RETRO SYNTH DEMO");
}

/* =====================================
   04. STOP SOUND
===================================== */

function stopOriginalAudio() {

    if (demoTimer !== null) {
        clearInterval(demoTimer);
        demoTimer = null;
    }

    soundNodes.forEach(node => {
        try {
            if (typeof node.stop === "function") {
                node.stop();
            }

            node.disconnect();

        } catch (error) {
            // 已停止的節點不再處理
        }
    });

    soundNodes = [];
    isPlaying = false;
}

document.addEventListener("song:play", stopOriginalAudio);

/* =====================================
   05. PLAY BUTTON
===================================== */

playButton?.addEventListener("click", async () => {
    const ready = await initializeMilkDrop();

    if (!ready || !audioContext) return;

    try {
        await audioContext.resume();

        if (audioContext.state !== "running") {
            setStatus("BROWSER BLOCKED AUDIO");
            return;
        }

        if (!isPlaying) {
            createOriginalAudio();
        }

    } catch (error) {
        console.error("Audio error:", error);
        setStatus("AUDIO START FAILED");
    }
});

/* =====================================
   06. STOP BUTTON
===================================== */

stopButton?.addEventListener("click", () => {
    stopOriginalAudio();

    if (masterGain && audioContext) {
        masterGain.gain.cancelScheduledValues(
            audioContext.currentTime
        );

        masterGain.gain.setTargetAtTime(
            0.0001,
            audioContext.currentTime,
            0.1
        );
    }

    setStatus("DEMO SOUND STOPPED");
});

/* =====================================
   07. NEXT VISUAL BUTTON
===================================== */

nextButton?.addEventListener("click", async () => {
    const ready = await initializeMilkDrop();

    if (ready) changePreset();
});

/* =====================================
   08. MILKDROP RENDER LOOP
===================================== */

function startRendering() {
    if (animationFrame !== null) return;

    let lastFrame = 0;

    function render(timestamp) {
        if (!visualizer) return;

        if (timestamp - lastFrame >= VISUALIZER_FRAME_INTERVAL) {
            lastFrame = timestamp;
            visualizer.render();
            updateBackgroundCanvas();
        }

        animationFrame =
            requestAnimationFrame(render);
    }

    animationFrame =
        requestAnimationFrame(render);
}

/* =====================================
   09. RESPONSIVE RESIZE
===================================== */

function resizeVisualizer() {
    if (!visualizer || !canvas) return;

    resizeBackgroundCanvas();

    const size = getCanvasSize();
    if (!size || size.width <= 1 || size.height <= 1) return;
    if (canvas.width === size.width && canvas.height === size.height) return;

    canvas.width = size.width;
    canvas.height = size.height;
    visualizer.setRendererSize(size.width, size.height);
    visualizer.render();
    updateBackgroundCanvas();
}

// 視窗尺寸改變時重新調整
window.addEventListener("resize", resizeVisualizer);
window.addEventListener("resize", resizeBackgroundCanvas);

const milkdropFrame = canvas?.parentElement;

if (window.ResizeObserver && milkdropFrame) {
    const resizeObserver = new ResizeObserver(resizeVisualizer);
    resizeObserver.observe(milkdropFrame);
}

/* =====================================
   10. AUTO START VISUALIZER
===================================== */

resizeBackgroundCanvas();
initializeMilkDrop();

/* =====================================
   11. CLEANUP
===================================== */

window.addEventListener("beforeunload", () => {
    stopOriginalAudio();

    if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
    }

    if (audioContext) {
        audioContext.close();
    }
});
