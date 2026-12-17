import PhotoSwipeLightbox from "https://cdn.jsdelivr.net/npm/photoswipe@5.4.4/dist/photoswipe-lightbox.esm.min.js";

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
