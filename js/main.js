// 聖誕節同樂會：禮物、美食與音樂
(() => {
    const container = document.querySelector("#content");
    const template = document.querySelector("#card-template");
    const tabs = document.querySelectorAll("aside .list");
    if (!container || !template) return;

    const partyIdeas = [
        {
            type: "gift",
            image: "images/santa.png",
            title: "聖誕驚喜交換禮物",
            material: "包裝精美的小禮物",
            size: "2–10 人",
            cost: "300–500 元",
            link: ""
        },
        {
            type: "gift",
            image: "images/christmas-tree.png",
            title: "手作聖誕禮盒",
            material: "卡片、小飾品與甜點",
            size: "全家一起",
            cost: "500 元左右",
            link: ""
        },
        {
            type: "gift",
            image: "images/LOGO.png",
            title: "同樂會紀念禮",
            material: "合照、手繪卡或小徽章",
            size: "全體參加者",
            cost: "依需求自訂",
            link: ""
        },
        {
            type: "food",
            image: "images/flower2.png",
            title: "溫暖節慶便當",
            material: "烤雞、麵包與時蔬",
            size: "4–8 人",
            cost: "800 元左右",
            link: ""
        },
        {
            type: "food",
            image: "images/flower3.png",
            title: "聖誕甜點分享盤",
            material: "餅乾、蛋糕與熱可可",
            size: "6–12 人",
            cost: "600 元左右",
            link: ""
        },
        {
            type: "food",
            image: "images/flower4.png",
            title: "繽紛蔬果餐桌",
            material: "水果、沙拉與季節蔬菜",
            size: "4–10 人",
            cost: "500 元左右",
            link: ""
        },
        {
            type: "music",
            image: "images/queen_event.png",
            title: "經典搖滾暖場",
            material: "Queen｜節奏開場",
            size: "派對進場",
            cost: "歡唱不設限",
            link: "detail.html"
        },
        {
            type: "music",
            image: "images/oasis_event.png",
            title: "合唱懷舊金曲",
            material: "Oasis｜朋友合唱",
            size: "全場參與",
            cost: "歡唱不設限",
            link: "detail.html"
        },
        {
            type: "music",
            image: "images/mj_event.png",
            title: "復古舞池時刻",
            material: "Michael Jackson｜全場起舞",
            size: "舞池模式",
            cost: "歡唱不設限",
            link: "detail.html"
        }
    ];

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

    render();
})();