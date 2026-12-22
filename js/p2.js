// [p2 音樂頁專用] 負責手機選單、歌曲分類、歌卡、YouTube 播放與迷你播放器捲動。
// 資料來源：js/list.json。分類值必須與 p2.html 中的 data-file 相同。
// jQuery 用於取得元素、綁定事件、載入 JSON，以及動態建立歌曲卡片。
$(function () {
    const $nav = $("#mainNav");
    const $menu = $(".menu");
    const $grid = $("#playlistGrid");
    let songs = null;          // 歌單只下載一次
    let category = "90s";
    let currentYtId = "";
    const desktopViewport = window.matchMedia("(min-width: 769px)");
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

    /* 點擊互動：手機選單點擊切換展開狀態，只切換 class，顯示方式交給 CSS */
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
        const name = `${song.title} - ${song.artist}`;
        setMarquee(muted
            ? `♪ 聖誕派對預備：${name} - 點擊播放器開啟聲音`
            : `♪ 正在播放聖誕派對音樂：${name}`);
        // 通知 MilkDrop 停止示範音效，避免兩種聲音重疊
        if (!muted) document.dispatchEvent(new CustomEvent("song:play"));
    }

    // 依資料動態標記正在播放的歌曲卡片（jQuery each）。
    function markPlaying() {
        $grid.find(".card").each(function () {
            $(this).toggleClass("playing", $(this).data("song").youtubeId === currentYtId);
        });
    }

    // 將文字安全地轉成 HTML 內容，避免 JSON 資料被當成 HTML 執行。
    function escapeHtml(value) {
        return $("<div>").text(value == null ? "" : String(value)).html();
    }

    /* 卡片：將一筆歌曲資料轉成安全的 HTML 字串。 */
    function createCard(song) {
        const title = escapeHtml(song.title || "Unknown Song");
        const artist = escapeHtml(song.artist || "Unknown Artist");
        const year = escapeHtml(song.year || "N/A");
        const story = escapeHtml(song.story || "A song with a special memory.");
        const image = escapeHtml(song.image || fallbackImage);

        return `
            <div class="card" role="button" tabindex="0" aria-label="播放歌曲：${title}">
                <div class="imgbox">
                    <img src="${image}" alt="${title} 像素插畫" loading="lazy" decoding="async">
                </div>
                <h3>▶ ${title}</h3>
                <span>${artist} (${year})</span>
                <span class="song-story">${story}</span>
            </div>`;
    }

    // 篩選資料：逐筆比對 song.type 與 category，再一次更新 .content。
    function render() {
        let html = "";
        const matchedSongs = [];

        $.each(songs, function (_, song) {
            if (String(song?.type || "") === category) {
                html += createCard(song);
                matchedSongs.push(song);
            }
        });

        const $content = $grid.find(".content");
        $content.empty();
        if (html) {
            $content.append(html);
            $content.find(".card").each(function (index) {
                $(this).data("song", matchedSongs[index]);
                $(this).find("img").one("error", function () {
                    this.src = fallbackImage;
                });
            });
        } else {
            $content.append(
                $("<div>", { class: "empty", text: "NO SONGS FOUND IN THIS CATEGORY." })
            );
        }
        markPlaying();
        if (window.AOS) window.AOS.refresh();
    }

    /* 分類頁籤：點擊切換分類、更新按鈕狀態並重新篩選歌單 */
    $(".list").on("click", function () {
        category = String($(this).data("file"));
        $(".list").removeClass("active").attr("aria-pressed", "false");
        $(this).addClass("active").attr("aria-pressed", "true");
        if (songs) render();
    });

    /* 點擊互動：點擊歌曲卡片切換播放內容；支援鍵盤觸發 */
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

    /* AJAX 載入歌單（$.getJSON）；載入後依資料動態產生卡片，首次靜音自動播放第一首 */
    $.getJSON("js/list.json")
        .done(data => {
            if (!Array.isArray(data)) {
                $grid.find(".content").html('<div class="empty">PLAYLIST DATA FORMAT ERROR.</div>');
                return;
            }
            songs = data;
            // 載入完成後先自動觸發一次目前的分類標籤。
            $(".list.active").trigger("click");
            if (songs.length) playSong(songs[0], true);
        })
        .fail(() => $grid.find(".content").html('<div class="empty">ERROR LOADING PLAYLIST. PLEASE RELOAD.</div>'));
});