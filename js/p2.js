$(function () {
    const $nav = $("#mainNav");
    const $menu = $(".menu");
    const $grid = $("#playlistGrid");
    let songs = null;          // 歌單只下載一次
    let category = "all";
    let currentYtId = "";

    /* 共用區塊 */
    $nav.load("nav.html");
    $("footer").load("footer.html");

    /* 手機選單：只切換 class，顯示方式交給 CSS */
    function setMenu(open) {
        $nav.toggleClass("mobile-open", open);
        $menu.attr("aria-expanded", String(open));
    }
    $menu.on("click", () => setMenu($menu.attr("aria-expanded") !== "true"));
    $nav.on("click", "a", () => setMenu(false));

    /* 跑馬燈 */
    function setMarquee(text) {
        $("#winamp-marquee").empty().append($("<span>").text(text));
    }

    /* 播放 */
    function playSong(song, muted) {
        const id = String(song.youtubeId || "");
        if (!/^[\w-]{11}$/.test(id)) {
            setMarquee("⚠ 此歌曲的 YouTube 影片 ID 未設定或格式錯誤");
            return;
        }
        currentYtId = id;
        markPlaying();
        $("#ytPlayer").attr("src",
            `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=${muted ? 1 : 0}&playsinline=1&rel=0`);
        const name = `${song.title} - ${song.artist}`;
        setMarquee(muted
            ? `♪ AUTOPLAY (MUTED) : ${name} - 點擊播放器開啟聲音`
            : `♪ NOW PLAYING : ${name}`);
        // 通知 MilkDrop 停止示範音效，避免兩種聲音重疊
        if (!muted) document.dispatchEvent(new CustomEvent("song:play"));
    }

    function markPlaying() {
        $grid.children(".card").each(function () {
            $(this).toggleClass("playing", $(this).data("song").youtubeId === currentYtId);
        });
    }

    /* 卡片 */
    function createCard(song) {
        const $img = $("<img>", { alt: `${song.title} 像素插畫`, loading: "lazy", decoding: "async" })
            .one("error", function () { this.src = "images/LOGO.png"; })
            .attr("src", song.image || "images/LOGO.png");

        return $("<div>", { class: "card", role: "button", tabindex: 0, "aria-label": `播放歌曲：${song.title}` })
            .data("song", song)
            .append(
                $("<div>", { class: "imgbox" }).append($img),
                $("<h3>").text(`▶ ${song.title || "Unknown Song"}`),
                $("<span>").text(`${song.artist || "Unknown Artist"} (${song.year || "N/A"})`),
                $("<span>", { class: "song-story" }).text(song.story || "A song with a special memory.")
            );
    }

    function render() {
        const list = songs.filter(s => category === "all" || s.type === category);
        $grid.empty().append(list.length
            ? list.map(createCard)
            : $("<div>", { class: "empty", text: "NO SONGS FOUND IN THIS CATEGORY." }));
        markPlaying();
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
        document.getElementById("winampPlayer").scrollIntoView({ block: "start" });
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