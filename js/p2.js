// [p2 專用] p2.html 的主要控制器：載入共用片段和 list.json，建立歌卡並控制 YouTube。
$(function () {
    const $nav = $("#mainNav");
    const $menu = $(".menu");
    const $grid = $("#playlistGrid");
    let songs = null;          // 歌單只下載一次
    let category = "90s";
    let currentYtId = "";
    const desktopViewport = window.matchMedia("(min-width: 769px)");
    const mobileViewport = window.matchMedia("(max-width: 768px)");
    const fallbackImage = "images/gift.png";

    // 計算元素相對整份文件的頂端座標，供點歌後捲動定位。
    function getDocumentTop(element) {
        let top = 0;
        let current = element;
        while (current) {
            top += current.offsetTop;
            current = current.offsetParent;
        }
        return top;
    }

    /* 共用區塊 */
    $nav.load("nav.html");
    $("footer").load("footer.html");

    /* 手機選單：只切換 class，顯示方式交給 CSS */
    function setMenu(open) {
        $nav.toggleClass("show", open);
        $menu.attr("aria-expanded", String(open))
            .attr("aria-label", open ? "關閉選單" : "開啟選單");
    }
    $menu.on("click", () => setMenu($menu.attr("aria-expanded") !== "true"));
    $nav.on("click", "a", () => setMenu(false));
    $(document).on("keydown", event => {
        if (event.key === "Escape") setMenu(false);
    });
    desktopViewport.addEventListener("change", event => {
        if (event.matches) setMenu(false);
    });

    // 手機版捲出 YouTube 視窗後，以底部迷你播放器繼續保留播放內容。
    let miniPlayerFrame = null;
    function updateMiniPlayer() {
        const playerWindow = document.getElementById("youtubePlayerWindow");
        const header = document.querySelector(".site-sticky-header");
        if (!mobileViewport.matches || !playerWindow || !currentYtId) {
            document.body.classList.remove("mini-player-active");
            return;
        }

        const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
        const documentTop = getDocumentTop(playerWindow);
        const miniThreshold = documentTop + playerWindow.offsetHeight - headerBottom - 12;
        document.body.classList.toggle(
            "mini-player-active",
            window.scrollY > miniThreshold
        );
    }

    function scheduleMiniPlayerUpdate() {
        if (miniPlayerFrame !== null) return;
        miniPlayerFrame = window.requestAnimationFrame(() => {
            miniPlayerFrame = null;
            updateMiniPlayer();
        });
    }

    window.addEventListener("scroll", scheduleMiniPlayerUpdate, { passive: true });
    window.addEventListener("resize", scheduleMiniPlayerUpdate);
    mobileViewport.addEventListener("change", scheduleMiniPlayerUpdate);

    /* 跑馬燈 */
    // 使用 text() 寫入跑馬燈，避免歌曲資料被當成 HTML。
    function setMarquee(text) {
        $("#winamp-marquee").empty().append($("<span>").text(text));
    }

    /* 播放 */
    // 將選取歌曲載入 YouTube；首次載入清單時會以靜音方式準備第一首。
    function playSong(song, muted) {
        const id = String(song.youtubeId || "");
        if (!/^[\w-]{11}$/.test(id)) {
            setMarquee("⚠ 此聖誕歌曲的 YouTube 影片 ID 未設定或格式錯誤");
            return;
        }
        currentYtId = id;
        markPlaying();
        $("#ytPlayer").attr("src",
            `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${muted ? 1 : 0}&playsinline=1&rel=0`);
        scheduleMiniPlayerUpdate();
        const name = `${song.title} - ${song.artist}`;
        setMarquee(muted
            ? `♪ 聖誕派對預備：${name} - 點擊播放器開啟聲音`
            : `♪ 正在播放聖誕派對音樂：${name}`);
        // 通知 MilkDrop 停止示範音效，避免兩種聲音重疊
        if (!muted) document.dispatchEvent(new CustomEvent("song:play"));
    }

    // 依目前 YouTube ID 標記正在播放的歌曲卡片。
    function markPlaying() {
        $grid.children(".card").each(function () {
            $(this).toggleClass("playing", $(this).data("song").youtubeId === currentYtId);
        });
    }

    /* 卡片 */
    // 建立一張歌曲卡片，圖片和文字都從 list.json 的同名欄位取值。
    function createCard(song) {
        const $img = $("<img>", { alt: `${song.title} 像素插畫`, loading: "lazy", decoding: "async" })
            .one("error", function () { this.src = fallbackImage; })
            .attr("src", song.image || fallbackImage);

        return $("<div>", { class: "card", role: "button", tabindex: 0, "aria-label": `播放歌曲：${song.title}` })
            .data("song", song)
            .append(
                $("<div>", { class: "imgbox" }).append($img),
                $("<h3>").text(`▶ ${song.title || "Unknown Song"}`),
                $("<span>").text(`${song.artist || "Unknown Artist"} (${song.year || "N/A"})`),
                $("<span>", { class: "song-story" }).text(song.story || "A song with a special memory.")
            );
    }

    // 依目前分類重新產生卡片，並在 DOM 更新後通知 AOS 重新掃描。
    function render() {
        const list = songs.filter(song => song.type === category);
        $grid.empty().append(list.length
            ? list.map(createCard)
            : $("<div>", { class: "empty", text: "NO SONGS FOUND IN THIS CATEGORY." }));
        markPlaying();
        if (window.AOS) window.AOS.refresh();
    }

    /* 分類 */
    $(".list").on("click", function () {
        category = String($(this).data("file"));
        $(".list").removeClass("active").attr("aria-pressed", "false");
        $(this).addClass("active").attr("aria-pressed", "true");
        if (songs) render();
    });

    /* 點擊與鍵盤操作 */
    $grid.on("click", ".card", function () {
        playSong($(this).data("song"), false);
        const playerWindow = document.getElementById("youtubePlayerWindow");
        const documentTop = getDocumentTop(playerWindow);
        const header = document.querySelector(".site-sticky-header");
        const headerOffset = header ? header.getBoundingClientRect().height + 15 : 0;
        window.scrollTo({
            top: Math.max(0, documentTop - headerOffset),
            behavior: "smooth"
        });
    });
    $grid.on("keydown", ".card", function (e) {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.click();
        }
    });

    /* 載入歌單，首次靜音自動播放第一首 */
    $.getJSON("js/list.json")
        .done(data => {
            if (!Array.isArray(data)) {
                $grid.html('<div class="empty">PLAYLIST DATA FORMAT ERROR.</div>');
                return;
            }
            songs = data;
            render();
            if (songs.length) playSong(songs[0], true);
        })
        .fail(() => $grid.html('<div class="empty">ERROR LOADING PLAYLIST. PLEASE RELOAD.</div>'));
});