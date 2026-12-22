// [首頁專用] 使用 jQuery 載入 menu.json，依分類篩選資料並建立卡片 HTML。
$(function () {
    // 取得卡片容器、分類按鈕與資料來源路徑。
    const $container = $("#content");
    const $tabs = $("#product .list");
    const MENU_URL = "js/menu.json";
    let partyIdeas = [];
    let currentType = "gift";

    if (window.AOS) {
        window.AOS.init({
            duration: 650,
            easing: "ease-out-cubic",
            offset: 80,
            once: false,
            disable: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        });
    }

    // 將資料轉成純文字再跳脫 HTML，避免字串被瀏覽器解析成標籤或腳本。
    function escapeHtml(value) {
        return $("<div>").text(value == null ? "" : String(value)).html();
    }

    // 僅接受網頁或檔案預覽中的安全相對網址，排除其他自訂通訊協定。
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
            return "";
        }
    }

    // 顯示空資料、格式錯誤或載入失敗訊息。
    function showMessage(className, text) {
        $container.html($("<div>", { class: className, text: text }));
    }

    // 把一筆 menu.json 資料轉成一張首頁卡片的 HTML 字串。
    function createCard(item, index) {
        const image = safeUrl(item.image);
        const link = safeUrl(item.link);
        const title = escapeHtml(item.title || "聖誕派對提案");
        const material = escapeHtml(item.material || "");
        const size = escapeHtml(item.size || "");
        const cost = escapeHtml(item.cost || "");
        const imageWidth = Number(item.imageWidth);
        const imageHeight = Number(item.imageHeight);
        const validSize = Number.isInteger(imageWidth) && imageWidth > 0 &&
            Number.isInteger(imageHeight) && imageHeight > 0;
        // PhotoSwipe 讀取 data-pswp-src 開啟圖片；href 同時保留無 JavaScript 時的圖片瀏覽備援。
        const imageAttributes = validSize
            ? ` data-pswp-src="${escapeHtml(image)}" data-pswp-width="${imageWidth}" data-pswp-height="${imageHeight}"`
            : ` data-pswp-src="${escapeHtml(image)}"`;
        const linkAttributes = link
            ? ` href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer"`
            : ' aria-disabled="true"';

        if (!image) {
            return "";
        }

        return `
            <div class="card" data-aos="zoom-in">
                <div class="imagebox">
                    <a class="gallery-image-link" href="${escapeHtml(image)}"${imageAttributes}>
                        <img src="${escapeHtml(image)}" alt="${title}" loading="lazy" decoding="async"
                            onerror="this.closest('.imagebox').hidden=true">
                    </a>
                    <span class="card-number" aria-hidden="true">NO. ${String(index + 1).padStart(3, "0")}</span>
                </div>
                <a class="card-info-link"${linkAttributes}>
                    <div class="card-info">
                        <div class="card-category">CHRISTMAS PICK</div>
                        <h3>${title}</h3>
                        <div class="card-details">
                            <span class="detail-label">亮點</span><span>${material}</span>
                            <span class="detail-label">對象</span><span>${size}</span>
                            <span class="detail-label">預算</span><span>${cost}</span>
                        </div>
                    </div>
                </a>
            </div>`;
    }

    // 篩選目前分類，逐筆建立卡片，再一次更新 #content。
    function render() {
        if (!partyIdeas.length) {
            showMessage("empty-message", "目前沒有可顯示的聖誕派對提案！");
            return;
        }

        let html = "";
        let shownIndex = 0;
        $.each(partyIdeas, function (_, item) {
            if (String(item?.type || "") === currentType) {
                html += createCard(item, shownIndex++);
            }
        });

        if (!html) {
            showMessage("empty-message", "這個分類目前沒有派對提案，敬請期待！");
            return;
        }

        $container.empty().append(html);
        if (window.AOS) window.AOS.refreshHard();
    }

    // 分類按鈕負責更新目前分類及 aria-pressed，之後重新篩選卡片。
    $tabs.on("click", function () {
        currentType = String($(this).data("file"));
        $tabs.removeClass("active").attr("aria-pressed", "false");
        $(this).addClass("active").attr("aria-pressed", "true");
        if (partyIdeas.length) render();
    });

    // 非同步載入 JSON；成功後保存資料並觸發目前分類。
    $.getJSON(MENU_URL)
        .done(data => {
            if (!Array.isArray(data)) {
                showMessage("error-message", "派對提案資料格式錯誤。");
                return;
            }
            partyIdeas = data;
            $("#product .list.active").trigger("click");
        })
        .fail(() => {
            showMessage("error-message", "派對提案暫時無法載入，請稍後重新整理頁面。");
        });
});