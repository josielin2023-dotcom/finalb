// [首頁專用] index.html 載入本檔；載入共用導覽／頁尾片段，並控制首頁選單與輪播。
(() => {
    // 取得導覽列與選單按鈕，供後續載入內容及控制選單使用。
    const nav = document.querySelector("#nav");
    const menuBtn = document.querySelector("#menuBtn");

    // 將指定 HTML 檔案載入到頁面中的目標元素。
    async function include(selector, url) {
        const target = document.querySelector(selector);
        // 頁面沒有該元素時不需載入，直接結束。
        if (!target) return;
        try {
            const response = await fetch(url);
            // HTTP 回應非成功狀態時，交由 catch 統一記錄錯誤。
            if (!response.ok) throw new Error(response.status);
            target.innerHTML = await response.text();
        } catch (error) {
            // 載入失敗時保留錯誤資訊，方便除錯。
            console.error(`${url} 載入失敗`, error);
        }
    }

    // 統一設定選單的顯示狀態，並同步更新無障礙屬性。
    function setMenu(open) {
        nav.classList.toggle("show", open);
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "關閉選單" : "開啟選單");
    }

    // 將共用導覽列與頁尾片段插入目前頁面。
    include("nav", "nav.html");
    include("footer", "footer.html");

    // 只有在導覽列和按鈕都存在時，才註冊選單互動事件。
    if (nav && menuBtn) {
        // 點擊按鈕時切換選單；點選導覽連結或按 Escape 時關閉。
        menuBtn.addEventListener("click", () => setMenu(!nav.classList.contains("show")));
        nav.addEventListener("click", e => e.target.closest("a") && setMenu(false));
        document.addEventListener("keydown", e => e.key === "Escape" && setMenu(false));
        // 視窗切換到桌面版寬度時，關閉行動版選單。
        matchMedia("(min-width: 769px)").addEventListener("change", e => e.matches && setMenu(false));
    }

    // 隱藏輪播中無法載入的圖片，避免顯示破圖。
    document.querySelectorAll(".swiper-slide > img").forEach(img => {
        const hide = () => (img.hidden = true);
        // complete 表示載入已結束；naturalWidth 為 0 代表圖片載入失敗。
        if (img.complete && !img.naturalWidth) hide();
        // 尚未完成載入時，等發生錯誤再隱藏圖片；once 避免重複處理。
        else img.addEventListener("error", hide, { once: true });
    });

    // 確認 Swiper 套件與輪播容器都存在後，才建立輪播。
    if (typeof Swiper !== "undefined" && document.querySelector(".mySwiper")) {
        // 尊重使用者的減少動態效果偏好，停用自動播放並取消轉場。
        const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
        new Swiper(".mySwiper", {
            loop: true, // 循環播放投影片。
            // 一般情況自動播放；減少動態效果時停用。
            autoplay: reduceMotion ? false : { delay:1000, disableOnInteraction: false, pauseOnMouseEnter: true },
            effect: "fade", // 使用淡入淡出切換效果。
            fadeEffect: { crossFade: true }, // 新舊投影片交疊淡化，讓轉場更平順。
            speed: reduceMotion ? 0 : 500, // 設定轉場時間；偏好減少動態時立即切換。
            pagination: { el: ".swiper-pagination", clickable: true } // 顯示可點擊的頁碼指示器。
        });
    }
})();