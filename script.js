
/* =========================================
   CHRISTMAS RADIO
   WINAMP × YOUTUBE × CHRISTMAS ARCHIVE
========================================= */


/* =========================================
   01. GLOBAL DATA
========================================= */

let websiteData = null;

let songsData = [];

let ytPlayer = null;
let ytReady = false;

let currentSongIndex = -1;
let currentCategory = "all";

let progressTimer = null;


/* =========================================
   02. START WEBSITE
========================================= */

document.addEventListener("DOMContentLoaded", async () => {

  try {

    const response = await fetch("data.json");

    if (!response.ok) {
      throw new Error("data.json 載入失敗");
    }

    websiteData = await response.json();

    const page = document.body.dataset.page;

    if (page === "home") {

      songsData = websiteData.songs || [];

      initVisualizer();

      initPlaylist();

      initPlayer();

    }

    if (page === "detail") {

      initDetail();

      initQuiz();

    }

  } catch (error) {

    console.error(error);

    const playlist = document.querySelector("#playlist");

    if (playlist) {
      playlist.textContent =
        "資料載入失敗，請確認 data.json 路徑並使用 Live Server 開啟。";
    }

  }

});


/* =========================================
   03. LOAD YOUTUBE API
========================================= */

function loadYouTubeAPI() {

  return new Promise((resolve, reject) => {

    if (window.YT && window.YT.Player) {
      resolve();
      return;
    }

    if (window.youtubeAPILoading) {
      window.youtubeAPILoading.then(resolve).catch(reject);
      return;
    }

    window.youtubeAPILoading = new Promise((apiResolve, apiReject) => {

      window.onYouTubeIframeAPIReady = function () {
        apiResolve();
      };

      const script = document.createElement("script");

      script.src = "https://www.youtube.com/iframe_api";

      script.onerror = () => {
        apiReject(new Error("YouTube API 載入失敗"));
      };

      document.head.appendChild(script);

    });

    window.youtubeAPILoading.then(resolve).catch(reject);

  });

}


/* =========================================
   04. INITIALIZE YOUTUBE PLAYER
========================================= */

async function initPlayer() {

  const status = document.querySelector("#playerStatus");
  const youtubeStatus = document.querySelector("#youtubeStatus");

  try {

    await loadYouTubeAPI();

    ytPlayer = new YT.Player("youtubePlayer", {

      width: "480",
      height: "270",

      playerVars: {
        autoplay: 0,
        controls: 1,
        playsinline: 1,
        rel: 0,
        modestbranding: 1
      },

      events: {

        onReady: function () {

          ytReady = true;

          youtubeStatus.textContent = "READY";

          status.textContent =
            "▶ YOUTUBE READY - SELECT A CHRISTMAS SONG.";

          ytPlayer.setVolume(70);

          startProgressTimer();

        },

        onStateChange: function (event) {

          updatePlayerState(event.data);

        },

        onError: function () {

          youtubeStatus.textContent = "ERROR";

          status.textContent =
            "▶ 無法播放此影片，請更換 YouTube 影片或確認是否允許嵌入。";

          document.querySelector("#playBtn").textContent = "▶";

        }

      }

    });

  } catch (error) {

    console.error(error);

    youtubeStatus.textContent = "ERROR";

    status.textContent =
      "▶ YouTube 載入失敗，請確認網路連線。";

  }


  /* PLAYER BUTTONS */

  document.querySelector("#playBtn")
    .addEventListener("click", togglePlay);

  document.querySelector("#stopBtn")
    .addEventListener("click", stopSong);

  document.querySelector("#nextBtn")
    .addEventListener("click", playNextSong);

  document.querySelector("#prevBtn")
    .addEventListener("click", playPreviousSong);


  /* VOLUME */

  document.querySelector("#volume")
    .addEventListener("input", event => {

      const value = Number(event.target.value);

      if (ytReady) {
        ytPlayer.setVolume(value);
      }

    });


  /* PROGRESS */

  const progress = document.querySelector("#progress");

  progress.addEventListener("change", event => {

    if (!ytReady) return;

    const duration = ytPlayer.getDuration();

    if (duration > 0) {

      const percentage = Number(event.target.value);

      const newTime = duration * percentage / 100;

      ytPlayer.seekTo(newTime, true);

    }

  });

}


/* =========================================
   05. PLAY SONG
========================================= */

function playSong(index) {

  if (!ytReady) {

    setPlayerStatus("YOUTUBE PLAYER IS LOADING...");

    return;

  }

  if (index < 0 || index >= songsData.length) return;

  const song = songsData[index];

  if (!song.youtubeId || song.youtubeId.trim() === "") {

    setPlayerStatus(
      "請先在 data.json 填入這首歌曲的 YouTube ID。"
    );

    return;

  }

  currentSongIndex = index;

  document.querySelector("#currentTitle").textContent =
    song.title;

  document.querySelector("#currentArtist").textContent =
    song.artist;

  document.querySelector("#visualizerMessage").textContent =
    "NOW PLAYING";

  document.querySelector("#youtubeStatus").textContent =
    "PLAYING";

  setPlayerStatus("NOW PLAYING - " + song.title);

  updateActiveSong();

  ytPlayer.loadVideoById(song.youtubeId);

}


/* =========================================
   06. PLAYER CONTROLS
========================================= */

function togglePlay() {

  if (!ytReady) {

    setPlayerStatus("YOUTUBE PLAYER IS LOADING...");

    return;

  }

  const state = ytPlayer.getPlayerState();

  if (state === YT.PlayerState.PLAYING) {

    ytPlayer.pauseVideo();

  } else if (currentSongIndex >= 0) {

    ytPlayer.playVideo();

  } else {

    const firstSong = songsData.findIndex(song =>
      song.youtubeId && song.youtubeId.trim() !== ""
    );

    if (firstSong >= 0) {
      playSong(firstSong);
    } else {
      setPlayerStatus("請先在 data.json 設定 YouTube ID。");
    }

  }

}


function stopSong() {

  if (!ytReady) return;

  ytPlayer.stopVideo();

  document.querySelector("#playBtn").textContent = "▶";

  document.querySelector("#progress").value = 0;

  document.querySelector("#currentTime").textContent = "00:00";

  setPlayerStatus("MUSIC STOPPED.");

}


function playNextSong() {

  if (!songsData.length) return;

  const nextIndex =
    currentSongIndex < 0
      ? 0
      : (currentSongIndex + 1) % songsData.length;

  playSong(nextIndex);

}


function playPreviousSong() {

  if (!songsData.length) return;

  const previousIndex =
    currentSongIndex <= 0
      ? songsData.length - 1
      : currentSongIndex - 1;

  playSong(previousIndex);

}


/* =========================================
   07. PLAYER STATE
========================================= */

function updatePlayerState(state) {

  const playBtn = document.querySelector("#playBtn");
  const youtubeStatus = document.querySelector("#youtubeStatus");

  if (state === YT.PlayerState.PLAYING) {

    playBtn.textContent = "Ⅱ";

    youtubeStatus.textContent = "PLAYING";

    setPlayerStatus("MUSIC IS PLAYING...");

  }

  if (state === YT.PlayerState.PAUSED) {

    playBtn.textContent = "▶";

    youtubeStatus.textContent = "PAUSED";

    setPlayerStatus("MUSIC PAUSED.");

  }

  if (state === YT.PlayerState.ENDED) {

    playBtn.textContent = "▶";

    playNextSong();

  }

  if (state === YT.PlayerState.BUFFERING) {

    youtubeStatus.textContent = "BUFFERING";

    setPlayerStatus("LOADING MUSIC...");

  }

}


function setPlayerStatus(message) {

  const status = document.querySelector("#playerStatus");

  if (status) {
    status.textContent = "▶ " + message;
  }

}


/* =========================================
   08. UPDATE PLAYING SONG
========================================= */

function updateActiveSong() {

  document.querySelectorAll(".song-item").forEach(item => {

    const index = Number(item.dataset.index);

    item.classList.toggle(
      "playing",
      index === currentSongIndex
    );

  });

}


/* =========================================
   09. PROGRESS TIMER
========================================= */

function startProgressTimer() {

  if (progressTimer) {
    clearInterval(progressTimer);
  }

  progressTimer = setInterval(() => {

    if (!ytReady) return;

    const state = ytPlayer.getPlayerState();

    if (state !== YT.PlayerState.PLAYING) return;

    const current = ytPlayer.getCurrentTime();
    const total = ytPlayer.getDuration();

    if (!Number.isFinite(total) || total <= 0) return;

    document.querySelector("#currentTime").textContent =
      formatTime(current);

    document.querySelector("#duration").textContent =
      formatTime(total);

    document.querySelector("#progress").value =
      (current / total) * 100;

  }, 500);

}


function formatTime(seconds) {

  if (!Number.isFinite(seconds)) {
    return "00:00";
  }

  const minutes = Math.floor(seconds / 60);

  const remainingSeconds = Math.floor(seconds % 60);

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(remainingSeconds).padStart(2, "0")
  );

}


/* =========================================
   10. PLAYLIST
========================================= */

function initPlaylist() {

  const playlist = document.querySelector("#playlist");

  const tabs = document.querySelector("#categoryTabs");

  if (!playlist || !tabs) return;


  function renderSongs(category = "all") {

    currentCategory = category;

    const filteredSongs = category === "all"
      ? songsData
      : songsData.filter(song =>
          song.category === category
        );

    playlist.innerHTML = "";

    if (!filteredSongs.length) {

      const empty = document.createElement("p");

      empty.className = "song-empty";

      empty.textContent = "目前沒有這個分類的歌曲。";

      playlist.appendChild(empty);

      return;

    }


    filteredSongs.forEach(song => {

      const originalIndex = songsData.indexOf(song);

      const item = document.createElement("div");

      item.className = "song-item";

      item.dataset.index = originalIndex;


      const number = document.createElement("span");

      number.className = "song-number";

      number.textContent =
        String(originalIndex + 1).padStart(2, "0");


      const info = document.createElement("div");

      const name = document.createElement("div");

      name.className = "song-name";

      name.textContent = song.title;


      const artist = document.createElement("span");

      artist.className = "song-artist";

      artist.textContent = song.artist;


      info.append(name, artist);


      const categoryLabel = document.createElement("span");

      categoryLabel.className = "song-category";

      categoryLabel.textContent = song.categoryLabel;


      item.append(number, info, categoryLabel);


      item.addEventListener("click", () => {

        playSong(originalIndex);

      });


      playlist.appendChild(item);

    });


    updateActiveSong();

  }


  /* CATEGORY BUTTONS */

  tabs.addEventListener("click", event => {

    const button = event.target.closest(".category-btn");

    if (!button) return;


    tabs.querySelectorAll(".category-btn").forEach(btn => {

      btn.classList.remove("active");

    });


    button.classList.add("active");

    renderSongs(button.dataset.category);

  });


  renderSongs();

}


/* =========================================
   11. MILKDROP STYLE VISUALIZER
========================================= */

function initVisualizer() {

  const canvas = document.querySelector("#visualizer");

  if (!canvas) return;

  const ctx = canvas.getContext("2d");

  let rotation = 0;

  let width = 0;
  let height = 0;


  function resizeCanvas() {

    const rect = canvas.getBoundingClientRect();

    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;

    canvas.width = Math.max(1, Math.floor(width * ratio));

    canvas.height = Math.max(1, Math.floor(height * ratio));

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  }


  window.addEventListener("resize", resizeCanvas);

  resizeCanvas();


  function draw() {

    requestAnimationFrame(draw);

    if (!width || !height) return;


    ctx.fillStyle = "rgba(3, 12, 8, 0.20)";

    ctx.fillRect(0, 0, width, height);


    const centerX = width / 2;

    const centerY = height / 2;

    const maxRadius = Math.min(width, height) * 0.34;


    rotation += 0.008;


    const pulse =
      1 + Math.sin(rotation * 2) * 0.12;


    /* RADIAL LINES */

    for (let i = 0; i < 72; i++) {

      const angle =
        (Math.PI * 2 / 72) * i + rotation;


      const wave =
        Math.sin(rotation * 2 + i * 0.2);


      const innerRadius = maxRadius * 0.35;

      const outerRadius =
        innerRadius + 25 + wave * 20;


      const x1 =
        centerX + Math.cos(angle) * innerRadius;

      const y1 =
        centerY + Math.sin(angle) * innerRadius;


      const x2 =
        centerX + Math.cos(angle) * outerRadius;

      const y2 =
        centerY + Math.sin(angle) * outerRadius;


      const hue = (i * 5 + rotation * 60) % 360;


      ctx.beginPath();

      ctx.moveTo(x1, y1);

      ctx.lineTo(x2, y2);

      ctx.strokeStyle =
        `hsl(${hue}, 90%, 65%)`;

      ctx.lineWidth = 2;

      ctx.shadowBlur = 12;

      ctx.shadowColor =
        `hsl(${hue}, 100%, 55%)`;

      ctx.stroke();

    }


    ctx.shadowBlur = 0;


    /* ROTATING RINGS */

    for (let ring = 0; ring < 5; ring++) {

      ctx.beginPath();

      ctx.ellipse(

        centerX,

        centerY,

        maxRadius * 0.2 * pulse + ring * 10,

        maxRadius * 0.13 * pulse + ring * 7,

        rotation * (ring % 2 ? 1 : -1),

        0,

        Math.PI * 2

      );

      ctx.strokeStyle =
        `hsla(${110 + ring * 50}, 90%, 65%, 0.75)`;

      ctx.lineWidth = 2;

      ctx.stroke();

    }


    /* CENTER STAR */

    ctx.fillStyle = "#f5d67b";

    ctx.shadowBlur = 18;

    ctx.shadowColor = "#f5d67b";

    ctx.font = "26px serif";

    ctx.textAlign = "center";

    ctx.textBaseline = "middle";

    ctx.fillText("✦", centerX, centerY);

    ctx.shadowBlur = 0;


    /* SNOW */

    for (let i = 0; i < 20; i++) {

      const x =
        (i * 67 + rotation * 25) % width;

      const y =
        (i * 41 + rotation * 18) % height;

      ctx.fillStyle = "rgba(255,255,255,0.5)";

      ctx.font = "12px serif";

      ctx.fillText("✦", x, y);

    }

  }


  draw();

}


/* =========================================
   12. DETAIL PAGE
========================================= */

function initDetail() {

  const params = new URLSearchParams(window.location.search);

  const categoryId =
    params.get("category") || "traditions";


  const categories = websiteData.categories || [];

  const category = categories.find(item =>
    item.id === categoryId
  ) || categories[0];


  if (!category) return;


  document.querySelector("#detailTitle").textContent =
    category.title;


  document.querySelector("#detailSubtitle").textContent =
    category.subtitle;


  document.querySelector("#articleEnglishTitle").textContent =
    category.title;


  document.querySelector("#articleTitle").textContent =
    category.articleTitle;


  document.querySelector("#articleDescription").textContent =
    category.description;


  /* ACTIVE CATEGORY */

  document.querySelectorAll("#guideTabs a").forEach(link => {

    link.classList.toggle(
      "active",
      link.dataset.category === category.id
    );

  });


  /* KNOWLEDGE CARDS */

  const knowledgeGrid =
    document.querySelector("#knowledgeGrid");


  const facts = (websiteData.knowledge || []).filter(item =>
    item.category === category.id
  );


  knowledgeGrid.innerHTML = "";


  facts.forEach((fact, index) => {

    const card = document.createElement("article");

    card.className = "knowledge-card";


    const number = document.createElement("span");

    number.className = "card-number";

    number.textContent =
      "FACT " + String(index + 1).padStart(2, "0");


    const title = document.createElement("h3");

    title.textContent = fact.question;


    const hint = document.createElement("p");

    hint.className = "card-hint";

    hint.textContent = "CLICK TO DISCOVER +";


    const answer = document.createElement("p");

    answer.className = "card-answer";

    answer.textContent = fact.answer;


    card.append(number, title, hint, answer);


    card.addEventListener("click", () => {

      card.classList.toggle("open");

      hint.textContent = card.classList.contains("open")
        ? "CLICK TO CLOSE −"
        : "CLICK TO DISCOVER +";

    });


    knowledgeGrid.appendChild(card);

  });


  if (facts.length === 0) {

    const empty = document.createElement("p");

    empty.textContent = "這個分類目前沒有知識卡片。";

    knowledgeGrid.appendChild(empty);

  }

}


/* =========================================
   13. CHRISTMAS QUIZ
========================================= */

function initQuiz() {

  const questions = websiteData.quiz || [];

  if (!questions.length) return;


  const questionText =
    document.querySelector("#quizQuestion");

  const optionsBox =
    document.querySelector("#quizOptions");

  const feedback =
    document.querySelector("#quizFeedback");

  const count =
    document.querySelector("#quizCount");

  const nextButton =
    document.querySelector("#nextQuestion");


  let currentQuestion = 0;

  let score = 0;

  let answered = false;

  let finished = false;


  function renderQuestion() {

    const question = questions[currentQuestion];

    answered = false;

    finished = false;


    count.textContent =
      `QUESTION ${String(currentQuestion + 1).padStart(2, "0")} / ${questions.length}`;


    questionText.textContent = question.question;

    feedback.textContent = "";

    optionsBox.innerHTML = "";

    nextButton.hidden = true;


    question.options.forEach((option, index) => {

      const button = document.createElement("button");

      button.className = "quiz-option";

      button.textContent = option;


      button.addEventListener("click", () => {

        if (answered || finished) return;

        answered = true;


        const correct = index === question.answer;


        if (correct) {

          score++;

          feedback.textContent =
            "✓ 答對了！" + question.explanation;

        } else {

          feedback.textContent =
            "✕ 再接再厲！" + question.explanation;

        }


        optionsBox.querySelectorAll("button").forEach((btn, i) => {

          btn.disabled = true;

          if (i === question.answer) {

            btn.style.background = "#245b3b";

            btn.style.color = "white";

          }

        });


        nextButton.hidden = false;

        nextButton.textContent =
          currentQuestion === questions.length - 1
            ? "查看成績 →"
            : "下一題 →";

      });


      optionsBox.appendChild(button);

    });

  }


  function showResult() {

    finished = true;

    questionText.textContent = "MERRY CHRISTMAS!";

    count.textContent = "QUIZ COMPLETED";

    optionsBox.innerHTML = "";

    feedback.textContent =
      `你答對了 ${score} / ${questions.length} 題！`;

    nextButton.textContent = "重新挑戰 ↻";

    nextButton.hidden = false;

  }


  nextButton.addEventListener("click", () => {

    if (finished) {

      currentQuestion = 0;

      score = 0;

      renderQuestion();

      return;

    }


    if (!answered) return;


    if (currentQuestion < questions.length - 1) {

      currentQuestion++;

      renderQuestion();

    } else {

      showResult();

    }

  });


  renderQuestion();

}
