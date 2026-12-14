
// =========================================
// WHAT TO EAT
// EX6 - COMMON FUNCTIONS
// =========================================

$(document).ready(function () {


    // =====================================
    // 01. LOAD NAVIGATION
    // =====================================

    $("nav").load("nav.html", function (response, status) {

        if (status === "error") {

            console.error("Navigation loading failed");

        }

    });


    // =====================================
    // 02. LOAD FOOTER
    // =====================================

    $("footer").load("footer.html", function (response, status) {

        if (status === "error") {

            console.error("Footer loading failed");

        }

    });


    // =====================================
    // 03. MOBILE MENU
    // =====================================

    const menuBtn = $("#menuBtn");
    const nav = $("#nav");


    menuBtn.on("click", function () {

        const isOpen = nav.hasClass("show");

        nav.toggleClass("show");

        menuBtn.attr("aria-expanded", !isOpen);

    });


    // 點擊導覽連結後關閉選單

    nav.on("click", "a", function () {

        if (window.innerWidth <= 768) {

            nav.removeClass("show");

            menuBtn.attr("aria-expanded", "false");

        }

    });


    // =====================================
    // 04. RESPONSIVE NAV
    // =====================================

    $(window).on("resize", function () {

        if (window.innerWidth > 768) {

            nav.removeClass("show");

            menuBtn.attr("aria-expanded", "false");

        }

    });


    // =====================================
    // 05. SWIPER
    // =====================================

    const slideCount = $(".mySwiper .swiper-slide").length;

    if (typeof Swiper !== "undefined" && slideCount > 0) {

       const swiper = new Swiper(".swiper", {
    loop: true,

    autoplay: {
        delay: 3000,
        disableOnInteraction: false
    },

    effect: "fade",
    fadeEffect: {
        crossFade: true
    },

    speed: 1000,

    pagination: {
        el: ".swiper-pagination",
        clickable: true
    }
});

    }


    // =====================================
    // 06. IMAGE FALLBACK
    // =====================================

    // Hero 圖片載入失敗時顯示底色
    $(".swiper-slide > img").on("error", function () {

        $(this).hide();

    });


});
