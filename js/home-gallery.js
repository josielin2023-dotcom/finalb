// [首頁專用] 將卡片圖片連結掛接到 PhotoSwipe。
// 原圖寬高來自 menu.json 的 imageWidth 與 imageHeight。
import PhotoSwipeLightbox from "https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe-lightbox.esm.min.js";

// 燈箱只搜尋首頁卡片中的圖片連結，垂直留白會依視窗高度自動縮放。
// 圖片連結的 href 與 data-pswp-src 都指向實際圖片，而不是卡片的跳轉網址。
// 卡片會在 $.getJSON() 完成後動態建立，因此使用子元素委派選擇器。
const lightbox = new PhotoSwipeLightbox({
    gallery: "#content",
    children: "a.gallery-image-link",
    paddingFn: viewportSize => {
        const verticalGutter = Math.min(48, Math.max(16, Math.round(viewportSize.y * 0.06)));
        return {
            top: verticalGutter,
            right: 0,
            bottom: verticalGutter,
            left: 0
        };
    },
    pswpModule: () => import("https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe.esm.min.js")
});

lightbox.init();
