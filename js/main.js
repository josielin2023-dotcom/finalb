
// =========================================
// WHAT TO EAT
// GOOGLE SHEET DATA SYSTEM
// =========================================


// =========================================
// 01. API SETTINGS
// =========================================

const API_URL = 'https://script.google.com/macros/s/AKfycbzB35lMOQvZg12fm1UVAm4skxg7ZVsokZ4_PcWUXBPpVGzpQhD6L_VeE6YnZ8NCuap4/exec';


// =========================================
// 02. INITIALIZE CARDS
// =========================================

function initCards() {

    const container = document.querySelector("#content");

    const template = document.querySelector("#card-template");

    const tabs = document.querySelectorAll("aside .list");


    // 沒有卡片區塊就不執行

    if (!container || !template) return;


    let allData = [];

    let currentType = null;


    // =====================================
    // 03. LOADING MESSAGE
    // =====================================

    function showLoading() {

        container.innerHTML = `
            <div class="loading">
                <span class="loading-icon">✳</span>
                <p>正在準備今日菜單...</p>
            </div>
        `;

    }


    // =====================================
    // 04. ERROR MESSAGE
    // =====================================

    function showError() {

        container.innerHTML = `
            <div class="error-message">
                <p>哎呀！菜單暫時無法載入。</p>
                <p>請稍後重新整理頁面。</p>
            </div>
        `;

    }


    // =====================================
    // 05. EMPTY MESSAGE
    // =====================================

    function showEmpty() {

        container.innerHTML = `
            <div class="empty-message">
                <p>✳</p>
                <p>這個分類目前還沒有美味提案。</p>
                <p>敬請期待下一道料理！</p>
            </div>
        `;

    }


    // =====================================
    // 06. LOAD GOOGLE SHEET
    // =====================================

    async function loadData() {

        showLoading();

        try {

            const response = await fetch(API_URL);

            if (!response.ok) {

                throw new Error("API Error: " + response.status);

            }

            const data = await response.json();


            // 確認資料格式

            if (!Array.isArray(data)) {

                throw new Error("Invalid data format");

            }


            allData = data;


            // 預設顯示 active 分類

            if (tabs.length > 0) {

                const activeTab =
                    document.querySelector("aside .list.active") || tabs[0];

                tabs.forEach(tab => {

                    tab.classList.remove("active");

                });

                activeTab.classList.add("active");

                currentType = activeTab.dataset.file;

                render(currentType);

            } else {

                render(null);

            }


        } catch (error) {

            console.error("Google Sheet Error:", error);

            showError();

        }

    }


    // =====================================
    // 07. RENDER CARDS
    // =====================================

    function render(type) {

        container.innerHTML = "";


        // 分類篩選

        const items = type

            ? allData.filter(item => {

                return String(item.type || "").trim() === type;

            })

            : allData;


        // 沒有資料

        if (items.length === 0) {

            showEmpty();

            return;

        }


        // 逐筆產生卡片

        items.forEach((item, index) => {

            const card = template.content.cloneNode(true);


            // 卡片欄位

            card.querySelectorAll("[data-field]").forEach(el => {

                const field = el.dataset.field;

                const value = item[field] ?? "";


                // =================================
                // IMAGE
                // =================================

                if (el.tagName === "IMG") {

                    const imageUrl = safeUrl(value, "");

                    if (imageUrl) {

                        el.src = imageUrl;

                        el.alt = item.title || "美食照片";

                        el.addEventListener("error", function () {

                            const imageBox = this.closest(".imagebox");

                            if (imageBox) {

                                imageBox.style.display = "none";

                            }

                        });

                    } else {

                        const imageBox = el.closest(".imagebox");

                        if (imageBox) {

                            imageBox.style.display = "none";

                        }

                    }

                }


                // =================================
                // LINK
                // =================================

                else if (el.tagName === "A") {

                    const link = safeUrl(value, "#");

                    el.href = link;

                    if (link === "#") {

                        el.removeAttribute("target");

                        el.removeAttribute("rel");

                    }

                }


                // =================================
                // TEXT
                // =================================

                else {

                    el.textContent = value;

                }

            });


            // =================================
            // CARD NUMBER
            // =================================

            const number = card.querySelector(".card-number");

            if (number) {

                number.textContent =
                    "NO. " + String(index + 1).padStart(3, "0");

            }


            // =================================
            // APPEND
            // =================================

            container.appendChild(card);

        });

    }


    // =====================================
    // 08. CATEGORY SWITCH
    // =====================================

    tabs.forEach(tab => {

        tab.addEventListener("click", function () {

            // 避免重複點擊同一分類

            if (currentType === this.dataset.file) return;


            // 更新分類狀態

            tabs.forEach(item => {

                item.classList.remove("active");

            });

            this.classList.add("active");


            // 更新目前分類

            currentType = this.dataset.file;


            // 重新顯示卡片

            render(currentType);

        });

    });


    // =====================================
    // 09. START
    // =====================================

    loadData();

}


// =========================================
// 10. SAFE URL
// =========================================

function safeUrl(url, fallback = "#") {

    if (typeof url !== "string" || !url.trim()) {

        return fallback;

    }

    try {

        const parsed = new URL(
            url.trim(),
            window.location.href
        );

        if (
            parsed.protocol === "http:" ||
            parsed.protocol === "https:"
        ) {

            return parsed.href;

        }

        return fallback;

    } catch (error) {

        return fallback;

    }

}


// =========================================
// 11. START
// =========================================

initCards();
