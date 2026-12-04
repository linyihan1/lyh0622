/* ==========================================================================
   唯品会特卖商城 · SVG 图标精灵
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   说明：以 <symbol> + <use> 的方式实现图标（矢量、可着色、无额外请求），
        页面中通过 <svg class="lin_yihan-icon"><use href="#lin_yihan-i-xxx"></use></svg> 引用。
   ========================================================================== */
(function () {
    "use strict";

    /* 线性图标：fill=none + stroke=currentColor */
    var lyhLineIcons = {
        search: '<circle cx="11" cy="11" r="7"/><path d="M16.6 16.6 21 21"/>',
        cart: '<path d="M3 4h2.4l2.3 11.1a2 2 0 0 0 2 1.6h8.1a2 2 0 0 0 2-1.6L21 8H6.2"/><circle cx="9.6" cy="20" r="1.4"/><circle cx="17.2" cy="20" r="1.4"/>',
        user: '<circle cx="12" cy="8" r="3.9"/><path d="M4.4 21a7.6 7.6 0 0 1 15.2 0"/>',
        location: '<path d="M12 21.5s6.8-6.1 6.8-10.7a6.8 6.8 0 1 0-13.6 0C5.2 15.4 12 21.5 12 21.5z"/><circle cx="12" cy="10.6" r="2.6"/>',
        down: '<path d="M6 9.5l6 6 6-6"/>',
        up: '<path d="M6 14.5l6-6 6 6"/>',
        left: '<path d="M15 4.5 7.5 12 15 19.5"/>',
        right: '<path d="M9 4.5 16.5 12 9 19.5"/>',
        top: '<path d="M12 19V5.5M5.5 12 12 5.5 18.5 12"/>',
        check: '<path d="M4.5 12.5l5 5 10-11"/>',
        close: '<path d="M6 6l12 12M18 6 6 18"/>',
        warning: '<path d="M12 3.4 21.4 20H2.6z"/><path d="M12 10v4.4"/><path d="M12 17.4h.01"/>',
        truck: '<path d="M2 6.5h11v9.5H2z"/><path d="M13 9.5h4.3l3.7 3.6V16H13z"/><circle cx="6.6" cy="18.4" r="1.6"/><circle cx="17" cy="18.4" r="1.6"/>',
        shield: '<path d="M12 3.2 19 6v6c0 4.3-2.9 8-7 9.3-4.1-1.3-7-5-7-9.3V6z"/><path d="M9 12l2.2 2.2L15.4 10"/>',
        refund: '<path d="M4.2 12a7.8 7.8 0 1 0 7.8-7.8"/><path d="M4.4 4.2v5h5"/>',
        service: '<path d="M4.2 14v-2.2a7.8 7.8 0 0 1 15.6 0V14"/><rect x="2.2" y="13" width="4.2" height="6.4" rx="2.1"/><rect x="17.6" y="13" width="4.2" height="6.4" rx="2.1"/>',
        vip: '<path d="M3.2 8.2 7.4 11 12 4.6 16.6 11l4.2-2.8-2.2 11.2H5.4z"/>',
        gift: '<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3 13.2h18M12 9v11"/><path d="M12 9c-2.1 0-4-1-4-2.7S10.2 3.4 12 9zm0 0c2.1 0 4-1 4-2.7S13.8 3.4 12 9z"/>',
        coupon: '<path d="M3 7.2h18v3c-1.2 0-2.1 1-2.1 2.2S19.8 14.6 21 14.6v2.2H3v-2.2c1.2 0 2.1-1 2.1-2.2S4.2 10.2 3 10.2z"/>',
        clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.2 2"/>',
        filter: '<path d="M3.2 5.4h17.6l-7 8v5.6l-3.6-1.8v-3.8z"/>',
        sort: '<path d="M7 4.6v14.8M7 19.4l-3-3M7 19.4l3-3M17 19.4V4.6M17 4.6l-3 3M17 4.6l3 3"/>',
        edit: '<path d="M4 20h4l10.2-10.2-4-4L4 16z"/><path d="M14.2 5.8 18.2 9.8"/>',
        trash: '<path d="M5 7h14M9.4 7V4.8h5.2V7"/><path d="M6.8 7 8 20h8l1.2-13"/>',
        plus: '<path d="M12 5.2v13.6M5.2 12h13.6"/>',
        minus: '<path d="M5.2 12h13.6"/>',
        chart: '<path d="M4.4 20V9.4M10 20V4.2M15.6 20v-6.4M2.4 20h19.2"/>',
        dashboard: '<rect x="3" y="3" width="8" height="8" rx="1.8"/><rect x="13" y="3" width="8" height="5" rx="1.8"/><rect x="13" y="10" width="8" height="11" rx="1.8"/><rect x="3" y="13" width="8" height="8" rx="1.8"/>',
        box: '<path d="M3.2 8 12 3.2 20.8 8v8L12 20.8 3.2 16z"/><path d="M3.2 8 12 12.8 20.8 8M12 12.8v8"/>',
        settings: '<path d="M3.6 7.2h9.2M17.6 7.2h2.8M3.6 16.8h3.2M11.6 16.8h8.8"/><circle cx="15.2" cy="7.2" r="2.3"/><circle cx="9.2" cy="16.8" r="2.3"/>',
        logout: '<path d="M14.8 3.8h4.2a2 2 0 0 1 2 2v12.4a2 2 0 0 1-2 2h-4.2"/><path d="M9.6 7.8 5.4 12l4.2 4.2M5.4 12h9.8"/>',
        eye: '<path d="M2.4 12S6.2 5.6 12 5.6 21.6 12 21.6 12 17.8 18.4 12 18.4 2.4 12 2.4 12z"/><circle cx="12" cy="12" r="2.8"/>',
        "eye-off": '<path d="M3.2 3.2 20.8 20.8"/><path d="M10.4 6.2A10.4 10.4 0 0 1 12 6.1c5.8 0 9.6 6 9.6 6a17.6 17.6 0 0 1-3.2 3.7M6.5 7.8A17 17 0 0 0 2.4 12s3.8 6.3 9.6 6.3a10 10 0 0 0 3.3-.6"/><path d="M9.9 10a2.9 2.9 0 0 0 4.1 4.1"/>',
        lock: '<rect x="4.6" y="10" width="14.8" height="9.8" rx="2.2"/><path d="M8.2 10V7.4a3.8 3.8 0 0 1 7.6 0V10"/>',
        mail: '<rect x="3" y="5.2" width="18" height="13.6" rx="2.2"/><path d="M3.6 6.6 12 13l8.4-6.4"/>',
        bell: '<path d="M6.2 16.2V11a5.8 5.8 0 1 1 11.6 0v5.2l1.6 2.4H4.6z"/><path d="M10 19.4a2 2 0 0 0 4 0"/>',
        home: '<path d="M4 10.4 12 4l8 6.4V20H4z"/><path d="M9.8 20v-5.6h4.4V20"/>',
        list: '<path d="M8.4 6.4h12.2M8.4 12h12.2M8.4 17.6h12.2"/><path d="M3.6 6.4h.01M3.6 12h.01M3.6 17.6h.01"/>',
        tag: '<path d="M3.4 12.6V4h8.6L20.6 12.6 12.6 21z"/><circle cx="8.2" cy="8.6" r="1.6"/>',
        fire: '<path d="M12 21.6c3.9 0 6.4-2.6 6.4-6 0-4.6-4-5.9-4-10.4-2.5 1-5 3.9-5 6.9-1-.6-1.5-1.9-1.5-3.4-1.7 2.3-2.5 4.2-2.5 6.9 0 3.4 2.6 6 6.6 6z"/>',
        mobile: '<rect x="7" y="2.6" width="10" height="18.8" rx="2.4"/><path d="M10.8 18.4h2.4"/>',
        calendar: '<rect x="3.2" y="5.4" width="17.6" height="15.4" rx="2.2"/><path d="M3.2 10.2h17.6M8.2 3.4v4M15.8 3.4v4"/>',
        heart: '<path d="M12 20.2S3.8 15.3 3.8 9.8A4.5 4.5 0 0 1 12 7.2a4.5 4.5 0 0 1 8.2 2.6c0 5.5-8.2 10.4-8.2 10.4z"/>',
        comment: '<path d="M20.4 12.4c0 4-3.8 7.2-8.4 7.2a9.8 9.8 0 0 1-2.9-.4L4.4 21l1.2-3.6A6.9 6.9 0 0 1 3.6 12.4c0-4 3.8-7.2 8.4-7.2s8.4 3.2 8.4 7.2z"/>',
        star: '<path d="M12 3.2l2.8 5.7 6.3.9-4.6 4.4 1.1 6.3L12 17.5 6.4 20.5l1.1-6.3L3 9.8l6.3-.9z"/>',
        qr: '<rect x="3.4" y="3.4" width="7" height="7" rx="1.4"/><rect x="13.6" y="3.4" width="7" height="7" rx="1.4"/><rect x="3.4" y="13.6" width="7" height="7" rx="1.4"/><path d="M13.6 13.6h3v3h-3zM20.6 13.6v7h-4"/><path d="M13.6 20.6h.01"/>',
        scan: '<path d="M4 8.4V5.6a1.6 1.6 0 0 1 1.6-1.6h2.8M15.6 4h2.8A1.6 1.6 0 0 1 20 5.6v2.8M20 15.6v2.8a1.6 1.6 0 0 1-1.6 1.6h-2.8M8.4 20H5.6A1.6 1.6 0 0 1 4 18.4v-2.8"/><path d="M4 12h16"/>',
        play: '<circle cx="12" cy="12" r="8.6"/><path d="M10.2 8.6 16 12l-5.8 3.4z"/>'
    };

    /* 面性图标：fill=currentColor */
    var lyhSolidIcons = {
        star: '<path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z"/>',
        heart: '<path d="M12 20.6S3.4 15.4 3.4 9.7A4.7 4.7 0 0 1 12 6.8a4.7 4.7 0 0 1 8.6 2.9c0 5.7-8.6 10.9-8.6 10.9z"/>',
        check: '<path d="M9.6 17.2 4.4 12l1.7-1.7 3.5 3.5 8-8L19.3 7.5z"/>',
        dot: '<circle cx="12" cy="12" r="5"/>'
    };

    function lyhBuildSprite() {
        var html = '<svg xmlns="http://www.w3.org/2000/svg" class="lin_yihan-sprite" aria-hidden="true">';
        var name;
        for (name in lyhLineIcons) {
            if (Object.prototype.hasOwnProperty.call(lyhLineIcons, name)) {
                html += '<symbol id="lin_yihan-i-' + name + '" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
                    + ' stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
                    + lyhLineIcons[name] + "</symbol>";
            }
        }
        for (name in lyhSolidIcons) {
            if (Object.prototype.hasOwnProperty.call(lyhSolidIcons, name)) {
                html += '<symbol id="lin_yihan-i-s-' + name + '" viewBox="0 0 24 24" fill="currentColor">'
                    + lyhSolidIcons[name] + "</symbol>";
            }
        }
        html += "</svg>";
        document.body.insertAdjacentHTML("afterbegin", html);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", lyhBuildSprite);
    } else {
        lyhBuildSprite();
    }
})();
