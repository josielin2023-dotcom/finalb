// [首頁專用] 負責 AOS 初始化、讀取 menu.json、篩選分類，以及複製卡片範本。
// 卡片欄位由 index.html 中 data-field 的名稱對應到 JSON 同名欄位。
(() => {
    // 取得卡片顯示區、卡片範本，以及分類切換按鈕。
    const container = document.querySelector("#content");
    const template = document.querySelector("#card-template");
    const tabs = document.querySelectorAll("aside .list");
    const aos = window.AOS;

    if (aos) {
        aos.init({
            duration: 650,
            easing: "ease-out-cubic",
            offset: 80,
            once: false,
            disable: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        });

        const componentObserver = new MutationObserver(() => aos.refreshHard());
        ["#nav", "#contact"].forEach(selector => {
            const element = document.querySelector(selector);
            if (element) componentObserver.observe(element, { childList: true, subtree: true });
        });
    }

    // 必要的 HTML 元素不存在時，無法產生卡片，因此停止執行。
    if (!container || !template) return;

    // 菜單資料來源，以及目前載入的提案與選取分類。
    const MENU_URL = "js/menu.json";
    let partyIdeas = [];
    let currentType = "gift";

    // 驗證網址，只允許 HTTP(S) 或本機預覽時指向專案內的相對路徑。
    function safeUrl(url) {
        if (typeof url !== "string" || !url.trim()) return "";
        const value = url.trim();
        try {
            const parsed = new URL(value, location.href);
            const isWebUrl = ["http:", "https:"].includes(parsed.protocol);
            const isLocalPreview =
                location.protocol === "file:" &&
                parsed.protocol === "file:" &&
                !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value) &&
                parsed.href.startsWith(new URL("./", location.href).href);
            return isWebUrl || isLocalPreview ? parsed.href : "";
        } catch {
            // 無法解析的網址視為無效，不放進頁面屬性中。
            return "";
        }
    }

    // 在卡片區顯示提示或錯誤訊息，並取代原有內容。
    function showMessage(className, text) {
        const box = document.createElement("div");
        box.className = className;
        box.textContent = text;
        container.replaceChildren(box);
    }

    // 複製 HTML 卡片範本，並將單筆提案資料填入對應欄位。
    function createCard(item, index) {
        const card = template.content.cloneNode(true);

        // 依照欄位的 data-field 屬性，填入圖片、連結或文字。
        card.querySelectorAll("[data-field]").forEach(el => {
            const value = item[el.dataset.field] ?? "";

            if (el.tagName === "IMG") {
                const box = el.closest(".imagebox");
                const src = safeUrl(value);
                // 圖片網址無效時隱藏圖片容器；載入失敗也採相同處理。
                if (!src) return (box.hidden = true);
                el.addEventListener("error", () => (box.hidden = true), { once: true });
                // 使用提案標題作為替代文字，提升圖片無法顯示時的可讀性。
                el.alt = item.title || "聖誕派對提案";
                el.src = src;
            } else if (el.tagName === "A") {
                const href = safeUrl(value);
                // 無效或空白連結不保留可點擊狀態，避免產生無作用的錨點。
                if (href) {
                    el.href = href;
                } else {
                    el.removeAttribute("href");
                    el.removeAttribute("target");
                    el.setAttribute("aria-disabled", "true");
                }
            } else {
                // 文字欄位透過 textContent 填入，避免資料被當成 HTML 解讀。
                el.textContent = value;
            }
        });

        const imageLink = card.querySelector(".gallery-image-link");
        const imageWidth = Number(item.imageWidth);
        const imageHeight = Number(item.imageHeight);
        if (imageLink && Number.isInteger(imageWidth) && imageWidth > 0 &&
            Number.isInteger(imageHeight) && imageHeight > 0) {
            imageLink.dataset.pswpWidth = String(imageWidth);
            imageLink.dataset.pswpHeight = String(imageHeight);
        } else if (imageLink) {
            imageLink.classList.remove("gallery-image-link");
        }

        // 顯示三位數序號，例如 NO. 001。
        card.querySelector(".card-number").textContent = `NO. ${String(index + 1).padStart(3, "0")}`;
        return card;
    }

    // 篩選目前分類的提案，建立卡片後一次更新畫面。
    function render() {
        // 分別處理沒有任何資料，以及目前分類沒有資料的情況。
        if (!partyIdeas.length) return showMessage("empty-message", "目前沒有可顯示的聖誕派對提案！");
        const items = partyIdeas.filter(item => String(item?.type ?? "") === currentType);
        if (!items.length) return showMessage("empty-message", "這個分類目前沒有派對提案，敬請期待！");

        // 先將卡片放入文件片段，再一次插入頁面，減少重複更新 DOM。
        const fragment = document.createDocumentFragment();
        items.forEach((item, i) => fragment.append(createCard(item, i)));
        container.replaceChildren(fragment);
        if (aos) aos.refreshHard();
    }

    // 點選分類時更新目前分類、按鈕狀態與卡片內容。
    tabs.forEach(tab => tab.addEventListener("click", () => {
        // 已選取的分類不需重複更新畫面。
        if (currentType === tab.dataset.file) return;
        currentType = tab.dataset.file;
        tabs.forEach(t => {
            // 以 active 樣式與 aria-pressed 狀態標示目前選取的分類。
            t.classList.toggle("active", t === tab);
            t.setAttribute("aria-pressed", String(t === tab));
        });
        render();
    }));

    // 非同步讀取菜單 JSON，確認資料格式後更新提案清單。
    async function loadMenu() {
        try {
            const response = await fetch(MENU_URL);
            // HTTP 請求失敗時轉為例外，交由 catch 顯示錯誤。
            if (!response.ok) throw new Error(`Menu Error: ${response.status}`);
            const data = await response.json();
            // 預期資料為陣列；格式不符時視為載入失敗。
            if (!Array.isArray(data)) throw new Error("Invalid menu format");
            partyIdeas = data;
            render();
        } catch (error) {
            // 保留錯誤細節供開發除錯，並向訪客顯示易懂的提示。
            console.error("聖誕派對菜單載入失敗:", error);
            showMessage("error-message", "派對提案暫時無法載入，請稍後重新整理頁面。");
        }
    }

    // 頁面初始化時開始載入提案資料。
    loadMenu();
})();