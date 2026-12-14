// Google Sheet 菜單卡片
(() => {
    const API_URL = "https://script.google.com/macros/s/AKfycbzB35lMOQvZg12fm1UVAm4skxg7ZVsokZ4_PcWUXBPpVGzpQhD6L_VeE6YnZ8NCuap4/exec";
    const CACHE_KEY = "whatToEat:menu";

    const container = document.querySelector("#content");
    const template = document.querySelector("#card-template");
    const tabs = document.querySelectorAll("aside .list");
    if (!container || !template) return;

    let allData = null;
    let currentType = document.querySelector("aside .list.active")?.dataset.file ?? tabs[0]?.dataset.file;

    function safeUrl(url) {
        if (typeof url !== "string" || !url.trim()) return "";
        try {
            const parsed = new URL(url.trim(), location.href);
            return ["http:", "https:"].includes(parsed.protocol) ? parsed.href : "";
        } catch {
            return "";
        }
    }

    function showMessage(className, text) {
        const box = document.createElement("div");
        box.className = className;
        box.textContent = text;
        container.replaceChildren(box);
    }

    function createCard(item, index) {
        const card = template.content.cloneNode(true);

        card.querySelectorAll("[data-field]").forEach(el => {
            const value = item[el.dataset.field] ?? "";

            if (el.tagName === "IMG") {
                const box = el.closest(".imagebox");
                const src = safeUrl(value);
                if (!src) return (box.hidden = true);
                el.addEventListener("error", () => (box.hidden = true), { once: true });
                el.alt = item.title || "美食照片";
                el.src = src;
            } else if (el.tagName === "A") {
                const href = safeUrl(value);
                if (href) el.href = href;
                else el.removeAttribute("target");
            } else {
                el.textContent = value;
            }
        });

        card.querySelector(".card-number").textContent = `NO. ${String(index + 1).padStart(3, "0")}`;
        return card;
    }

    function render() {
        const items = allData.filter(item => !currentType || String(item?.type ?? "").trim() === currentType);
        if (!items.length) return showMessage("empty-message", "這個分類目前還沒有美味提案，敬請期待！");

        const fragment = document.createDocumentFragment();
        items.forEach((item, i) => fragment.append(createCard(item, i)));
        container.replaceChildren(fragment);
    }

    // 先顯示上次的資料，再到背景抓最新版
    async function loadData() {
        let cached = null;
        try {
            cached = localStorage.getItem(CACHE_KEY);
            const data = JSON.parse(cached);
            if (Array.isArray(data)) {
                allData = data;
                render();
            }
        } catch { /* 快取無法使用時忽略 */ }

        try {
            const response = await fetch(API_URL, { signal: AbortSignal.timeout(15000) });
            if (!response.ok) throw new Error(`API Error: ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error("Invalid data format");

            const fresh = JSON.stringify(data);
            if (allData && fresh === cached) return;
            allData = data;
            render();
            try { localStorage.setItem(CACHE_KEY, fresh); } catch { /* 忽略 */ }
        } catch (error) {
            console.error("Google Sheet Error:", error);
            if (!allData) showMessage("error-message", "菜單暫時無法載入，請稍後重新整理頁面。");
        }
    }

    tabs.forEach(tab => tab.addEventListener("click", () => {
        if (currentType === tab.dataset.file) return;
        currentType = tab.dataset.file;
        tabs.forEach(t => {
            t.classList.toggle("active", t === tab);
            t.setAttribute("aria-pressed", String(t === tab));
        });
        if (allData) render();
    }));

    loadData();
})();