# 專案檔案與互動教學

本專案是純前端聖誕派對網站，瀏覽器直接載入 HTML、CSS、JavaScript 與 JSON。網站有兩個入口頁：

- `index.html`：主視覺輪播、禮物／美食／音樂分類及首頁卡片。
- `p2.html`：MilkDrop 視覺化、YouTube 播放器與歌曲分類。

## 一、檔案角色

### 首頁

| 檔案 | 功能 | 教學重點 |
| --- | --- | --- |
| `index.html` | 首頁結構、輪播、分類按鈕、卡片容器與頁尾 | 卡片 HTML 由 JavaScript 動態建立，不是預先寫在此檔中的固定卡片 |
| `css/style.css` | 首頁版面、配色、輪播、卡片及響應式樣式 | 修改主色、卡片尺寸或手機版版面 |
| `js/script.js` | 行動版選單與 Swiper 輪播 | 使用 `#nav`、`#menuBtn`、`.mySwiper` |
| `js/main.js` | 讀取首頁資料、篩選分類並建立卡片 HTML | 使用 `js/menu.json`、`#product .list`、`#content` |
| `js/home-gallery.js` | 把卡片圖片連接 PhotoSwipe 圖片燈箱 | 圖片資料中的像素尺寸會成為燈箱尺寸 |
| `js/tree-parallax.js` | 依捲動位置旋轉背景聖誕樹 | 將角度寫入 `#scrollTree` 的 `--tree-angle` |
| `js/menu.json` | 首頁禮物、美食與音樂提案資料 | `type` 必須與分類按鈕的 `data-file` 相同 |

### 音樂頁

| 檔案 | 功能 | 教學重點 |
| --- | --- | --- |
| `p2.html` | 音樂頁結構、播放器、分類按鈕與歌單容器 | 所有互動元件有對應的固定 ID |
| `css/p2.css` | 音樂頁版面、Winamp 外觀、歌單與手機版樣式 | 修改播放器、卡片或迷你播放器版面 |
| `js/p2.js` | 載入歌曲、篩選分類、建立歌卡並播放 YouTube | 使用 `js/list.json`、`#playlistGrid`、`#ytPlayer` |
| `js/milkdrop.js` | 建立 MilkDrop 視覺化與合成示範音效 | 使用頁面中的兩個 Canvas、狀態列及三個控制鈕 |
| `js/aos-init.js` | 控制播放器進場與手機版 YouTube 尺寸 | 監聽捲動、視窗尺寸及偏好減少動態效果設定 |
| `js/list.json` | 歌曲標題、歌手、年份、故事、圖片與 YouTube ID | `type` 必須與分類按鈕的 `data-file` 相同 |

### 共用資源

| 檔案 | 功能 |
| --- | --- |
| `css/footer.css` | 首頁與音樂頁共用的頁尾版面 |
| `css/snow.css` | 首頁與音樂頁共用的雪花動畫及減少動態效果設定 |
| `images/` | 輪播、聖誕樹、禮物、提案卡片與歌曲縮圖素材 |

## 二、新增或修改資料流程

### 首頁：新增一張禮物、美食或音樂卡片

1. 在 `js/menu.json` 新增一個物件。
2. 設定符合分類的 `type`：
   - `gift`：聖誕禮物
   - `food`：節慶美食
   - `music`：聖誕音樂
3. 設定 `image`、`title`、`material`、`size`、`cost` 與 `link`。
4. 瀏覽器載入 `index.html` 後，[`js/main.js`](./js/main.js)執行 `$.getJSON("js/menu.json")`。
5. 點擊分類按鈕時，程式讀出按鈕的 `data-file`，再逐筆比對資料的 `type`。
6. 符合的資料會由 `createCard()` 建立卡片字串。
7. 卡片字串透過 `.append(html)` 插入 `index.html` 的 `#content`。

例如：

```json
{
  "type": "gift",
  "image": "images/g1.jpeg",
  "imageWidth": 1920,
  "imageHeight": 795,
  "title": "收藏品",
  "material": "公仔、娃娃、卡片",
  "size": "喜歡收藏的人",
  "cost": "$300–500 元",
  "link": "p2.html"
}
```

標題來自 `title`；`js/main.js` 中的：

```js
<h3>${title}</h3>
```

決定標題放在卡片的 `<h3>`。

### 音樂頁：新增一首歌曲

1. 在 `js/list.json` 新增一個物件。
2. 設定 `image`、`title`、`artist`、`youtubeId`、`story`、`year` 與 `type`。
3. `youtubeId`只填 11 個字元左右的 YouTube 影片 ID，不要貼整段網址。
4. 瀏覽器載入 `p2.html` 後，[`js/p2.js`](./js/p2.js)執行 `$.getJSON("js/list.json")`。
5. 載入完成後，程式自動觸發目前分類按鈕。
6. `render()`逐筆比對 `song.type === category`。
7. `createCard()`建立卡片字串，再插入 `#playlistGrid` 內的 `.content`。

標題來自 `song.title`；[`js/p2.js`](./js/p2.js)中的：

```js
<h3>▶ ${title}</h3>
```

決定標題位置。

## 三、分類篩選原理

首頁分類按鈕位於 `index.html`：

```html
<button class="list active" data-file="gift">聖誕禮物</button>
```

[`js/main.js`](./js/main.js)點擊時讀出：

```js
currentType = String($(this).data("file"));
```

然後逐筆比對：

```js
if (String(item?.type || "") === currentType)
```

音樂頁同樣使用：

```html
<button class="list active" data-file="90s">經典</button>
```

與：

```js
category = String($(this).data("file"));
if (String(song?.type || "") === category)
```

因此按鈕的 `data-file` 必須與 JSON 的 `type` 完全相同。

## 四、修改後如何更新

- 使用 Live Server 或其他本機 HTTP 伺服器預覽。
- 修改 JSON、HTML、CSS 或 JavaScript 後，儲存並重新整理瀏覽器。
- 部署到正式主機後，需要重新部署或確認 Vercel 部署完成。
- GitHub、Vercel 是區分大小寫的平台：`list.json` 和 `List.json` 是不同檔名。
- 必須透過 HTTP 預覽。直接使用 `file://` 可能因瀏覽器安全規則而無法載入 JSON。

## 五、公開與隱私

瀏覽器會下載全部可存取的靜態資料與圖片。任何人都可能透過開發者工具或直接輸入網址取得：

- `js/list.json`
- `js/menu.json`
- `images/a1.png`
- `images/g1.jpeg`

先把不公開資料留在前端 JSON 只能「暫時隱藏分類」，不能保護內容。真正需要權限控制時，資料應放在伺服器、資料庫或需要驗證的 API 中。

## 六、安全的文字與 HTML 寫入

目前兩份 JavaScript 都使用 `escapeHtml()` 將資料轉成安全文字，再拼進卡片 HTML：

```js
function escapeHtml(value) {
    return $("<div>").text(value == null ? "" : String(value)).html();
}
```

- 使用者或外部資料不要直接交給 `.html()`。
- `.text()`、`textContent`與適當跳脫，可避免資料被解析成惡意 HTML。
- 圖片與連結仍需驗證；目前圖片會驗證網址，YouTube 也會驗證影片 ID 格式。

## 七、常見修改位置

| 修改需求 | 修改位置 |
| --- | --- |
| 首頁文字或輪播 | `index.html` |
| 首頁卡片欄位或圖片資料 | `js/menu.json` |
| 首頁卡片 HTML 與篩選邏輯 | `js/main.js` |
| 首頁配色或版面 | `css/style.css` |
| 首頁輪播設定 | `js/script.js` |
| 首頁圖片燈箱留白 | `js/home-gallery.js` |
| 背景聖誕樹角度 | `js/tree-parallax.js` |
| 音樂資料或年份 | `js/list.json` |
| 歌曲卡片或分類邏輯 | `js/p2.js` |
| 播放器文字或按鈕 ID | `p2.html` |
| MilkDrop 視覺化或音效 | `js/milkdrop.js` |
| AOS 進場與 iframe 尺寸 | `js/aos-init.js` |
| 音樂頁配色或版面 | `css/p2.css` |
| 雪花數量或動畫 | `p2.html`／`index.html`及`css/snow.css` |
| 共用頁尾外觀 | `css/footer.css` |

## 八、檢查清單

- 新增資料後確認 JSON 格式正確：雙引號、逗號位置與欄位拼字。
- 確認分類的 `type` 與按鈕的 `data-file` 相同。
- 確認圖片路徑存在且大小寫正確。
- 確認 YouTube ID不是完整網址。
- 使用開發者工具的 Console 查看 JavaScript 錯誤。
- 使用 Network 的 Fetch/XHR 確認 JSON 是否載入成功。
- 首頁測試分類、燈箱、輪播與頁尾。
- 音樂頁測試分類、YouTube 播放、MilkDrop 三個控制與手機版播放器。
- 兩頁測試鍵盤操作、無障礙狀態與 `prefers-reduced-motion`。
