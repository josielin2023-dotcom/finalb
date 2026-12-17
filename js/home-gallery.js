// [首頁專用] 將卡片圖片連結交給 PhotoSwipe；原圖尺寸由 menu.json 的 imageWidth/imageHeight 提供。
import PhotoSwipeLightbox from "https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe-lightbox.esm.min.js";

// 燈箱只搜尋首頁卡片中的圖片連結，垂直留白會依視窗高度自動縮放。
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
