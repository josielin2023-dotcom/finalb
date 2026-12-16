// 聖誕節同樂會：禮物、美食與音樂
(() => {
    const container = document.querySelector("#content");
    const template = document.querySelector("#card-template");
    const tabs = document.querySelectorAll("aside .list");
    if (!container || !template) return;

    const MENU_URL = "js/menu.json";
    let partyIdeas = [];
    let currentType = "gift";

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
                el.alt = item.title || "聖誕派對提案";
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
        if (!partyIdeas.length) return showMessage("empty-message", "目前沒有可顯示的聖誕派對提案！");
        const items = partyIdeas.filter(item => String(item?.type ?? "") === currentType);
        if (!items.length) return showMessage("empty-message", "這個分類目前沒有派對提案，敬請期待！");

        const fragment = document.createDocumentFragment();
        items.forEach((item, i) => fragment.append(createCard(item, i)));
        container.replaceChildren(fragment);
    }

    tabs.forEach(tab => tab.addEventListener("click", () => {
        if (currentType === tab.dataset.file) return;
        currentType = tab.dataset.file;
        tabs.forEach(t => {
            t.classList.toggle("active", t === tab);
            t.setAttribute("aria-pressed", String(t === tab));
        });
        render();
    }));

    async function loadMenu() {
        try {
            const response = await fetch(MENU_URL);
            if (!response.ok) throw new Error(`Menu Error: ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error("Invalid menu format");
            partyIdeas = data;
            render();
        } catch (error) {
            console.error("聖誕派對菜單載入失敗:", error);
            showMessage("error-message", "派對提案暫時無法載入，請稍後重新整理頁面。");
        }
    }

    loadMenu();
})();