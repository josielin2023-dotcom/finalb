// 共用功能：導覽列、頁尾、手機選單、輪播
(() => {
    const nav = document.querySelector("#nav");
    const menuBtn = document.querySelector("#menuBtn");

    async function include(selector, url) {
        const target = document.querySelector(selector);
        if (!target) return;
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(response.status);
            target.innerHTML = await response.text();
        } catch (error) {
            console.error(`${url} 載入失敗`, error);
        }
    }

    function setMenu(open) {
        nav.classList.toggle("show", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "關閉選單" : "開啟選單");
    }

    include("nav", "nav.html");
    include("footer", "footer.html");

    if (nav && menuBtn) {
        menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("show")));
        nav.addEventListener("click", e => e.target.closest("a") && setMenu(false));
        document.addEventListener("keydown", e => e.key === "Escape" && setMenu(false));
        matchMedia("(min-width: 769px)").addEventListener("change", e => e.matches && setMenu(false));
    }

    document.querySelectorAll(".swiper-slide > img").forEach(img => {
        const hide = () => (img.hidden = true);
        if (img.complete && !img.naturalWidth) hide();
        else img.addEventListener("error", hide, { once: true });
    });

    if (typeof Swiper !== "undefined" && document.querySelector(".mySwiper")) {
        const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
        new Swiper(".mySwiper", {
            loop: true,
            autoplay: reduceMotion ? false : { delay: 800, disableOnInteraction: false, pauseOnMouseEnter: true },
            effect: "fade",
            fadeEffect: { crossFade: true },
            speed: reduceMotion ? 0 : 100,
            pagination: { el: ".swiper-pagination", clickable: true }
        });
    }
})();