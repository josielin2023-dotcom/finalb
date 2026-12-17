// [p2 專用] 初始化播放器視窗的 Flip 進場效果，並確保視窗能完整進入可視區域。

document.addEventListener("DOMContentLoaded", () => {
    const isMobileViewport = window.matchMedia("(max-width: 768px)").matches;
    const youtubeWindow = document.querySelector("#youtubePlayerWindow");
    const youtubeFrame = document.querySelector("#ytPlayer");

    // The mobile layout does not need a flip transform on the YouTube window.
    // Disabling it also prevents the cross-origin iframe from capturing a
    // transient transformed size in emulators.
    if (isMobileViewport && youtubeWindow) {
        youtubeWindow.removeAttribute("data-aos");
        youtubeWindow.classList.remove("aos-init", "aos-animate");
    }

    const syncMobileYoutubeSize = () => {
        if (!isMobileViewport || !youtubeWindow || !youtubeFrame) return;
        const frameBox = youtubeWindow.querySelector(".winamp-yt-box");
        if (!frameBox) return;

        const rect = frameBox.getBoundingClientRect();
        youtubeFrame.style.position = "absolute";
        youtubeFrame.style.inset = "0";
        youtubeFrame.style.width = `${rect.width}px`;
        youtubeFrame.style.height = `${rect.height}px`;
        youtubeFrame.style.maxWidth = "none";
        youtubeFrame.style.minWidth = "100%";
        youtubeFrame.style.minHeight = "100%";
    };

    if (isMobileViewport && youtubeWindow) {
        syncMobileYoutubeSize();
        window.addEventListener("resize", syncMobileYoutubeSize);
        if ("ResizeObserver" in window) {
            const frameObserver = new ResizeObserver(syncMobileYoutubeSize);
            frameObserver.observe(youtubeWindow.querySelector(".winamp-yt-box"));
        }
    }

    if (!window.AOS || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const playerWindows = Array.from(document.querySelectorAll("#winampPlayer, #youtubePlayerWindow"))
        .filter(playerWindow => !isMobileViewport || playerWindow.id !== "youtubePlayerWindow");
    // 先移除 HTML 上的初始 AOS 標記，再由本檔依播放器可視狀態控制 Flip 動畫。
    playerWindows.forEach(playerWindow => playerWindow.removeAttribute("data-aos"));

    window.AOS.init({
        duration: 500,
        easing: "ease-out",
        once: false,
        mirror: true,
        offset: 80,
        disableMutationObserver: true
    });

    playerWindows.forEach(playerWindow => {
        playerWindow.setAttribute("data-aos", "flip-up");
        playerWindow.classList.add("aos-init");
    });

    // 計算播放器在整份文件中的座標，避免只用視窗座標判斷捲動位置。
    const getDocumentTop = element => {
        let top = 0;
        let current = element;
        while (current) {
            top += current.offsetTop;
            current = current.offsetParent;
        }
        return top;
    };

    // 播放器進入視窗才顯示 Flip 結果。
    const updatePlayerWindows = () => {
        const header = document.querySelector(".site-sticky-header");
        const viewportTop = window.scrollY +
            (header ? header.getBoundingClientRect().bottom : 0) + 12;
        const viewportBottom = window.scrollY + window.innerHeight - 12;

        playerWindows.forEach(playerWindow => {
            const top = getDocumentTop(playerWindow);
            const bottom = top + playerWindow.offsetHeight;
            const enteringViewport = top < viewportBottom - 80 && bottom > viewportTop;
            playerWindow.classList.toggle("aos-animate", enteringViewport);
        });
    };

    window.addEventListener("scroll", updatePlayerWindows, { passive: true });
    window.addEventListener("resize", updatePlayerWindows);
    updatePlayerWindows();
    document.documentElement.classList.add("aos-ready");
});
