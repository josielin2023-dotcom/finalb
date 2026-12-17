# 專案檔案與互動教學

這個網站有兩個入口頁：`index.html` 是首頁，`p2.html` 是音樂頁（專案中也稱 p2）。本指南依「誰載入誰、誰負責什麼」整理檔案；保留既有資料夾和相對路徑，避免搬檔後圖片、JSON 或頁面片段失效。

## 1. 檔案地圖

### 首頁：`index.html`

| 檔案 | 用途 | 主要互動 |
| --- | --- | --- |
| [`index.html`](./index.html) | 首頁結構、主視覺輪播、分類按鈕、卡片範本、樹與頁尾禮物位置 | 載入首頁 CSS 和下列 JavaScript |
| [`css/style.css`](./css/style.css) | 首頁色彩、輪播、分類、卡片、樹的尺寸／置中、禮物圖片與版面斷點 | `data-aos` 外觀、卡片 hover、手機版規則 |
| [`js/script.js`](./js/script.js) | 首頁共用載入與互動：載入導覽／頁尾、手機選單、Swiper | 使用 `nav.html`、`footer.html` |
| [`js/main.js`](./js/main.js) | 讀取首頁提案、分類篩選、產生卡片、啟動首頁 AOS | 使用 `js/menu.json` 和 `#card-template` |
| [`js/home-gallery.js`](./js/home-gallery.js) | PhotoSwipe 首頁圖片燈箱 | 尋找 `.gallery-image-link` 與圖片像素尺寸 |
| [`js/tree-parallax.js`](./js/tree-parallax.js) | 依捲動進度改變背景樹的水平視角 | 將角度寫入 `#scrollTree` 的 `--tree-angle` |
| [`js/menu.json`](./js/menu.json) | 首頁禮物、美食、音樂提案資料 | `type` 必須對應首頁分類按鈕的 `data-file` |

### 音樂頁：`p2.html`（p2）

| 檔案 | 用途 | 主要互動 |
| --- | --- | --- |
| [`p2.html`](./p2.html) | 播放器、歌單分類、卡片容器與介紹區 | 頁面 ID 供 `p2.js`、`milkdrop.js` 尋找 |
| [`css/p2.css`](./css/p2.css) | 音樂頁專用色彩、Winamp/MilkDrop、YouTube、歌單卡片、手機迷你播放器 | 斷點和 `body.mini-player-active` 控制小播放器 |
| [`js/p2.js`](./js/p2.js) | 載入共用片段與歌曲資料、建立歌卡、播放 YouTube、分類切換、手機迷你播放器 | 使用 `js/list.json`；播放歌曲時發出 `song:play` |
| [`js/milkdrop.js`](./js/milkdrop.js) | 載入 Butterchurn/MilkDrop、渲染視覺效果、合成示範音效 | 使用 `p2.html` 裡的 Canvas、狀態欄與按鈕 ID |
| [`js/aos-init.js`](./js/aos-init.js) | 音樂頁播放器進入視窗時的 Flip 動畫與尺寸適配 | 監聽捲動、視窗大小與迷你播放器狀態 |
| [`js/list.json`](./js/list.json) | 音樂頁歌曲資料 | `type` 對應 90s、british、party 分類 |

### 共用資源

| 檔案 | 用途 |
| --- | --- |
| [`nav.html`](./nav.html) | 由兩頁各自的 JavaScript 載入的導覽連結片段 |
| [`footer.html`](./footer.html) | 由兩頁各自的 JavaScript 載入的頁尾文字片段 |
| [`css/footer.css`](./css/footer.css) | 兩頁共用的頁尾排版與顏色 |
| [`css/snow.css`](./css/snow.css) | 兩頁共用雪花容器、單片雪花動畫與減少動態效果設定 |

### 圖片素材

| 檔案 | 用途 |
| --- | --- |
| `images/christmas-bg.jpg` | 首頁主視覺輪播背景 |
| `images/santa.png` | 首頁輪播與 `menu.json` 提案圖片 |
| `images/christmas-tree.png` | 首頁輪播與 `menu.json` 提案圖片 |
| `images/christmas-tree-parallax.png` | 首頁固定背景樹；透明背景版本，角度由 `tree-parallax.js` 控制 |
| `images/gift.png` | 首頁貼齊頁尾上緣的禮物裝飾 |
| `images/flower2.png`、`images/flower3.png`、`images/flower4.png` | `menu.json` 中的美食提案圖片 |
| `images/LOGO.png` | 品牌圖示，也是首頁／歌曲圖片載入失敗時的替代圖 |
| `images/beatles_event.png`、`images/mj_event.png`、`images/nirvana_event.png`、`images/oasis_event.png`、`images/queen_event.png`、`images/skidrow_event.png` | `list.json` 的音樂卡片圖片；部分也用於首頁音樂提案 |
| `images/flower.png` | 目前沒有程式引用的素材；確認不再需要前再刪除 |

## 2. 兩頁如何互相配合

### 首頁資料流程

1. 瀏覽器讀取 `index.html`，先建立輪播、分類按鈕、`#content` 卡片容器和 `<template id="card-template">`。
2. `js/script.js` 載入 `nav.html`、`footer.html`，設定手機選單並建立 Swiper 輪播。
3. `js/main.js` 讀取 `js/menu.json`，用 `type` 篩選目前分類，複製卡片範本後把欄位填進 `[data-field]`。
4. `js/home-gallery.js` 將卡片圖片連結交給 PhotoSwipe；`js/tree-parallax.js` 更新背景樹角度。
5. `css/style.css` 控制版面和 hover/AOS 外觀；`css/snow.css`、`css/footer.css` 提供共用效果。

### 音樂頁資料流程

1. `p2.html` 建立 MilkDrop、YouTube、歌單分類與 `#playlistGrid` 容器。
2. `js/p2.js` 透過 jQuery 載入共用導覽／頁尾，再讀取 `js/list.json` 產生歌曲卡片。
3. 點歌時 `p2.js` 更新 YouTube iframe 和跑馬燈，並把頁面滑到 YouTube 視窗；手機捲出播放器後加入 `mini-player-active`。
4. `js/milkdrop.js` 使用同一頁的 Canvas 顯示視覺效果。YouTube 開始有聲播放時，`song:play` 事件會停止 MilkDrop 示範音效，避免聲音重疊。
5. `js/aos-init.js` 管理兩個播放器視窗的 Flip 進場；`css/p2.css` 管理播放器、歌卡和迷你播放器樣式。

## 3. 要改哪裡的文字、圖片或資料

### 首頁

- 主視覺文字、輪播圖片、分類按鈕名稱、頁面介紹：改 [`index.html`](./index.html)。
- 卡片內容：改 [`js/menu.json`](./js/menu.json)。每筆資料的 `type`、`image`、`title`、`material`、`size`、`cost`、`link` 會填入 `index.html` 的同名 `data-field`。
- 換卡片範本或欄位：同步修改 `index.html` 的 `#card-template` 和 [`js/main.js`](./js/main.js)。
- PhotoSwipe 需要正確的 `imageWidth`、`imageHeight`（原圖像素尺寸）；缺少尺寸時，程式會保留一般連結但不把圖片加入燈箱。
- 改分類名稱時，首頁按鈕 `data-file` 必須與 `menu.json` 的 `type` 相同（目前是 `gift`、`food`、`music`）。
- 換樹或頁尾禮物：改 `index.html` 中 `#scrollTree`／`images/gift.png` 的路徑；不要把它們移進共用頁尾，樹與禮物的版面規則在 `css/style.css`。

### 音樂頁

- 歌曲、歌手、年份、故事、分類和縮圖：改 [`js/list.json`](./js/list.json)。
- 每筆 `youtubeId` 填 YouTube 影片 ID（不是整段網址）；`type` 必須對應 `p2.html` 的分類按鈕 `data-file`。
- 播放器按鈕和狀態文字：改 `p2.html` 對應 ID 的元素，再確認 `js/milkdrop.js` 使用相同 ID。
- 頁面介紹文字與分類名稱：改 [`p2.html`](./p2.html)。

### 共用內容與素材路徑

- 導覽項目：改 [`nav.html`](./nav.html)；首頁由 `script.js` 載入，音樂頁由 `p2.js` 載入。
- 頁尾文字：改 [`footer.html`](./footer.html)；外觀在 `css/footer.css`。
- 圖片路徑以專案根目錄為基準（例如 `images/LOGO.png`）。加入素材後，要同步改 HTML 或 JSON 的路徑。
- `menu.json`、`list.json` 必須保持合法 JSON：使用雙引號、最後一項不可多逗號，也不可直接寫 `//` 註解；欄位說明請維護在本指南。

## 4. 效果在哪裡調整

| 效果 | 控制位置 | 可調項目 |
| --- | --- | --- |
| 首頁主色、字體 | `css/style.css` 的 `:root` | `--cream`、`--orange`、`--brown`、字型變數 |
| 首頁輪播切換 | `js/script.js` | autoplay `delay`、`effect`、`speed` |
| 首頁 AOS 進場 | `index.html` 的 `data-aos`、`js/main.js` | 動畫名稱、duration、offset；目前主要區塊用 `zoom-in` |
| 首頁卡片黑白／彩色、放大 | `css/style.css` 的 `.card`、`.card[data-aos]:hover` | 預設 `grayscale(1)`、hover filter、scale |
| PhotoSwipe 燈箱留白 | `js/home-gallery.js` | `paddingFn` 的垂直留白 |
| 雪花數量、位置、速度、大小 | `index.html`／`p2.html` 的 `.snowflake` 數量與 `css/snow.css` 的 `nth-child` | `--flake-x`、`animation-duration`、`animation-delay`、`--size` |
| 背景樹位置、大小、透明度 | `css/style.css` 的 `.scroll-tree-stage`、`.scroll-tree` | 容器寬高、透明度、置中方式 |
| 背景樹旋轉角度 | `js/tree-parallax.js` | `angle` 的最小角度與總變化範圍 |
| 頁尾禮物貼齊方式 | `index.html`、`css/style.css` 的 `.footer-gift-placement` | 圖片寬度、上方留白、手機版尺寸 |
| 音樂頁顏色與字型 | `css/p2.css` 的 `:root` | `--blue`、`--red`、`--yellow`、字型與播放器尺寸 |
| 歌單欄數與手機迷你播放器 | `css/p2.css`、`js/p2.js` | media query、`mini-player-active`、YouTube 視窗尺寸 |
| MilkDrop 畫面更新率／背景取樣率 | `js/milkdrop.js` | `VISUALIZER_FRAME_INTERVAL`、`BACKGROUND_FRAME_INTERVAL` |
| MilkDrop 音色 | `js/milkdrop.js` 的 `createOriginalAudio()` | 音符頻率、振盪器波形、音量與音符間隔 |
| 音樂頁 Flip 動畫與播放器適配 | `js/aos-init.js` | duration、offset、播放器可視高度與尺寸 |
| 頁尾外觀 | `css/footer.css` | 共用頁尾間距、顏色、手機版換行 |

兩頁都有 `prefers-reduced-motion` 設定。新增動畫時，請保留使用者要求減少動態效果時的停用／簡化行為。

## 5. 建議的預覽與檢查方式

- 使用 VS Code Live Server 或其他本機 HTTP 伺服器預覽。首頁和音樂頁會 `fetch` JSON 與 HTML 片段，直接用 `file://` 開啟時可能被瀏覽器的本機檔案安全規則擋住。
- 首頁改完先測分類切換、圖片燈箱和頁尾；音樂頁改完測分類、播放、MilkDrop 三個控制，以及手機迷你播放器。
- 檢查圖片路徑大小寫與 JSON 格式；可用瀏覽器開發者工具的 Console/Network 找載入失敗。
