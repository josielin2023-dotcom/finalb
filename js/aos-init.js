let miniPlayerStateObserver;

document.addEventListener("DOMContentLoaded", () => {
    if (!window.AOS || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const playerWindows = Array.from(document.querySelectorAll("#winampPlayer, #youtubePlayerWindow"));
    // Let scrolling into the visible page area trigger the player-window Flip animations.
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

    const getDocumentTop = element => {
        let top = 0;
        let current = element;
        while (current) {
            top += current.offsetTop;
            current = current.offsetParent;
        }
        return top;
    };

    const fitPlayerWindows = () => {
        const header = document.querySelector(".site-sticky-header");
        const availableHeight = window.innerHeight -
            (header ? header.getBoundingClientRect().height : 0) - 32;
        let changed = false;

        playerWindows.forEach(playerWindow => {
            const previousMaxWidth = playerWindow.style.maxWidth;
            playerWindow.style.maxWidth = "";
            if (playerWindow.offsetHeight <= availableHeight) {
                changed = changed || previousMaxWidth !== "";
                return;
            }

            let minWidth = 180;
            let maxWidth = playerWindow.offsetWidth;
            for (let i = 0; i < 12; i += 1) {
                const candidateWidth = (minWidth + maxWidth) / 2;
                playerWindow.style.maxWidth = `${candidateWidth}px`;
                if (playerWindow.offsetHeight <= availableHeight) {
                    minWidth = candidateWidth;
                } else {
                    maxWidth = candidateWidth;
                }
            }

            playerWindow.style.maxWidth = `${Math.floor(minWidth)}px`;
            changed = changed || previousMaxWidth !== playerWindow.style.maxWidth;
        });

        return changed;
    };

    const updatePlayerWindows = () => {
        const header = document.querySelector(".site-sticky-header");
        const viewportTop = window.scrollY +
            (header ? header.getBoundingClientRect().bottom : 0) + 12;
        const viewportBottom = window.scrollY + window.innerHeight - 12;
        const miniPlayerActive = document.body.classList.contains("mini-player-active");

        playerWindows.forEach(playerWindow => {
            const top = getDocumentTop(playerWindow);
            const bottom = top + playerWindow.offsetHeight;
            const enteringViewport = top < viewportBottom - 80 && bottom > viewportTop;
            const keepMiniPlayerVisible =
                playerWindow.id === "youtubePlayerWindow" && miniPlayerActive;
            playerWindow.classList.toggle("aos-animate", enteringViewport || keepMiniPlayerVisible);
        });
    };

    const fitAndUpdatePlayerWindows = () => {
        if (fitPlayerWindows()) window.AOS.refresh();
        updatePlayerWindows();
    };

    window.addEventListener("scroll", updatePlayerWindows, { passive: true });
    window.addEventListener("resize", fitAndUpdatePlayerWindows);
    miniPlayerStateObserver = new MutationObserver(updatePlayerWindows);
    miniPlayerStateObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["class"]
    });
    fitAndUpdatePlayerWindows();
    document.documentElement.classList.add("aos-ready");
});
