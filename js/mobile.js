/* ==========================================================================
   唯品会特卖商城 · 手机版脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   说明：1) 给 <html> 标注当前页面，配合 css/mobile.css 做页面级适配；
        2) 注入底部 Tab 栏（首页 / 分类 / 特卖 / 购物车 / 我的）并高亮当前页；
        3) 注入「手机版 / 电脑版」切换按钮，选择结果保存在本地。
        脚本放在页面末尾，解析到即执行，避免出现样式闪烁。
   ========================================================================== */
(function () {
    "use strict";

    var lyhViewKey = "lyh_view";
    var lyhRoot = document.documentElement;
    var lyhFile = window.location.pathname.split("/").pop() || "index.html";

    /* 底部 Tab 栏配置：与唯品会App保持一致 */
    var lyhTabs = [
        { file: "index.html", name: "首页", icon: "home" },
        { file: "list.html", name: "订阅", icon: "heart" },
        { file: "cart.html", name: "购物车", icon: "cart", badge: true },
        { file: "member.html", name: "个人中心", icon: "user" }
    ];

    /* ---------------- 1. 标记当前页面 ---------------- */
    function lyhMarkPage() {
        var name = lyhFile.replace(/\.html$/, "");
        lyhRoot.className = (lyhRoot.className + " lin_yihan-page-" + (name || "index")).trim();
    }

    /* ---------------- 2. 底部 Tab 栏 ---------------- */
    function lyhBuildTabbar() {
        /* 登录页为独立全屏页面，不显示 Tab 栏 */
        if (lyhFile === "login.html") {
            return null;
        }
        var html = '<nav class="lin_yihan-tabbar">';
        lyhTabs.forEach(function (tab) {
            var on = tab.file === lyhFile ? " lin_yihan-tabbar-on" : "";
            html += '<a class="lin_yihan-tabbar-item' + on + '" href="' + tab.file + '">'
                + (window.LYH ? LYH.icon(tab.icon) : "")
                + "<span>" + tab.name + "</span>"
                + (tab.badge ? '<i class="lin_yihan-tabbar-badge" data-lin_yihan-cart-num>0</i>' : "")
                + "</a>";
        });
        html += "</nav>";
        document.body.insertAdjacentHTML("beforeend", html);
        return document.querySelector(".lin_yihan-tabbar");
    }

    /* ---------------- 3. 手机版 / 电脑版切换 ---------------- */
    function lyhApplyMode(mode) {
        var isMobile = mode !== "desktop";
        lyhRoot.classList.toggle("lin_yihan-app", isMobile);
        lyhRoot.classList.toggle("lin_yihan-desktop", !isMobile);
        var btn = document.querySelector(".lin_yihan-view-toggle");
        if (btn) {
            btn.textContent = isMobile ? "电脑版" : "手机版";
            btn.setAttribute("title", isMobile ? "切换到电脑版布局" : "切换到手机版布局");
        }
    }

    function lyhBuildToggle() {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lin_yihan-view-toggle";
        btn.addEventListener("click", function () {
            var isMobile = lyhRoot.classList.contains("lin_yihan-app");
            try {
                window.localStorage.setItem(lyhViewKey, isMobile ? "desktop" : "mobile");
            } catch (err) {
                /* 隐私模式下忽略写入失败 */
            }
            lyhApplyMode(isMobile ? "desktop" : "mobile");
            if (window.LYH) {
                LYH.toast(isMobile ? "已切换为电脑版" : "已切换为手机版");
            }
            window.scrollTo({ top: 0 });
        });
        document.body.appendChild(btn);
        return btn;
    }

    function lyhInitMode() {
        var saved = null;
        try {
            saved = window.localStorage.getItem(lyhViewKey);
        } catch (err) {
            saved = null;
        }
        /* 没有手动选择过时，默认使用手机版 */
        lyhApplyMode(saved === "desktop" ? "desktop" : "mobile");
    }

    /* ---------------- 初始化 ---------------- */
    lyhMarkPage();
    lyhBuildTabbar();
    lyhBuildToggle();
    lyhInitMode();

    if (window.LYH && LYH.refreshBadge) {
        LYH.refreshBadge();
    }
})();
