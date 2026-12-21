// [首頁專用] 使用頁面捲動比例更新聖誕樹的視角角度。
// 樹的位置、尺寸與透明度由 css/style.css 控制，本檔只更新 --tree-angle。
(() => {
    const tree = document.querySelector("#scrollTree");
    if (!tree || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frameRequested = false;

    const updateTreeAngle = () => {
        frameRequested = false;
        // 將整頁捲動比例轉成 -32 到 +32 度，讓樹的視角隨頁面進度改變。
        const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollableHeight > 0
            ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight))
            : 0;
        const angle = -32 + progress * 64;

        tree.style.setProperty("--tree-angle", `${angle.toFixed(2)}deg`);
    };

    const scheduleTreeUpdate = () => {
        if (frameRequested) return;
        // 捲動事件密集發生時，每個畫面最多只排一次更新。
        frameRequested = true;
        window.requestAnimationFrame(updateTreeAngle);
    };

    window.addEventListener("scroll", scheduleTreeUpdate, { passive: true });
    window.addEventListener("resize", scheduleTreeUpdate);
    updateTreeAngle();
})();
