/* ==========================================================================
   唯品会特卖商城 · 首页脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   JavaScript 效果：轮播图自动播放 / 限时特卖倒计时 / 抢购榜单 / 分类入口 /
                  品牌墙渲染 / 加入购物车（公共能力）
   ========================================================================== */
(function () {
    "use strict";

    var lyhBannerTimer = null;
    var lyhBannerIndex = 0;
    var lyhBannerTotal = 0;

    /* ---------------- 1. 首页轮播图 ---------------- */
    function lyhInitBanner(list) {
        var track = document.querySelector(".lin_yihan-banner-track-js");
        var dots = document.querySelector(".lin_yihan-banner-dots-js");
        var box = document.querySelector(".lin_yihan-banner");
        if (!track || !list.length) {
            return;
        }
        lyhBannerTotal = list.length;
        track.innerHTML = list.map(function (item) {
            return ''
                + '<a class="lin_yihan-banner-slide" href="' + LYH.escape(item.link) + '">'
                + '  <img class="lin_yihan-banner-bg" src="' + LYH.escape(item.image) + '" alt="' + LYH.escape(item.title) + '">'
                + '  <div class="lin_yihan-banner-text">'
                + '    <span class="lin_yihan-banner-tag">' + LYH.escape(item.tag) + "</span>"
                + '    <h3 class="lin_yihan-banner-title">' + LYH.escape(item.title) + "</h3>"
                + '    <p class="lin_yihan-banner-desc">' + LYH.escape(item.desc) + "</p>"
                + '    <span class="lin_yihan-banner-btn">立即抢购'
                +      '<svg class="lin_yihan-icon" aria-hidden="true"><use href="#lin_yihan-i-right"></use></svg></span>'
                + "  </div>"
                + "</a>";
        }).join("");
        dots.innerHTML = list.map(function (item, index) {
            return '<button type="button" class="lin_yihan-banner-dot' + (index === 0 ? " lin_yihan-banner-dot-on" : "")
                + '" data-lin_yihan-dot="' + index + '" aria-label="第 ' + (index + 1) + ' 张"></button>';
        }).join("");

        function lyhGoTo(index) {
            lyhBannerIndex = (index + lyhBannerTotal) % lyhBannerTotal;
            track.style.transform = "translateX(-" + lyhBannerIndex * 100 + "%)";
            Array.prototype.forEach.call(dots.children, function (dot, i) {
                dot.classList.toggle("lin_yihan-banner-dot-on", i === lyhBannerIndex);
            });
        }

        function lyhStart() {
            window.clearInterval(lyhBannerTimer);
            lyhBannerTimer = window.setInterval(function () {
                lyhGoTo(lyhBannerIndex + 1);
            }, 4000);
        }

        document.querySelector(".lin_yihan-banner-prev").addEventListener("click", function () {
            lyhGoTo(lyhBannerIndex - 1);
            lyhStart();
        });
        document.querySelector(".lin_yihan-banner-next").addEventListener("click", function () {
            lyhGoTo(lyhBannerIndex + 1);
            lyhStart();
        });
        dots.addEventListener("click", function (event) {
            var dot = event.target.closest("[data-lin_yihan-dot]");
            if (!dot) {
                return;
            }
            lyhGoTo(Number(dot.getAttribute("data-lin_yihan-dot")));
            lyhStart();
        });
        box.addEventListener("mouseenter", function () {
            window.clearInterval(lyhBannerTimer);
        });
        box.addEventListener("mouseleave", lyhStart);

        /* 手机端手指左右滑动切换（滑动距离超过 40px 且横向位移更大时生效） */
        var lyhStartX = 0;
        var lyhStartY = 0;
        var lyhTouching = false;
        box.addEventListener("touchstart", function (event) {
            var touch = event.touches[0];
            lyhStartX = touch.clientX;
            lyhStartY = touch.clientY;
            lyhTouching = true;
            window.clearInterval(lyhBannerTimer);
        }, { passive: true });
        box.addEventListener("touchend", function (event) {
            if (!lyhTouching) {
                return;
            }
            lyhTouching = false;
            var touch = event.changedTouches[0];
            var dy = touch.clientY - lyhStartY;
            var dx = touch.clientX - lyhStartX;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
                lyhGoTo(dx < 0 ? lyhBannerIndex + 1 : lyhBannerIndex - 1);
            }
            lyhStart();
        }, { passive: true });

        lyhStart();
    }

    /* ---------------- 2. 限时特卖倒计时 ---------------- */
    function lyhInitCountdown() {
        var hourNode = document.querySelector(".lin_yihan-countdown-hour-js");
        var minNode = document.querySelector(".lin_yihan-countdown-min-js");
        var secNode = document.querySelector(".lin_yihan-countdown-sec-js");
        if (!hourNode) {
            return;
        }
        var endTime = new Date().getTime() + 2 * 60 * 60 * 1000;
        var cardTimeNode = document.querySelector(".lin_yihan-m-sale3-time-js");

        function lyhPad(num) {
            return num < 10 ? "0" + num : String(num);
        }

        function lyhTick() {
            var diff = Math.max(0, endTime - new Date().getTime());
            var hh = lyhPad(Math.floor(diff / 3600000));
            var mm = lyhPad(Math.floor(diff % 3600000 / 60000));
            var ss = lyhPad(Math.floor(diff % 60000 / 1000));
            hourNode.textContent = hh;
            minNode.textContent = mm;
            secNode.textContent = ss;
            if (cardTimeNode) {
                cardTimeNode.textContent = hh + ":" + mm + ":" + ss;
            }
            if (diff <= 0) {
                endTime = new Date().getTime() + 2 * 60 * 60 * 1000;
                LYH.toast("本场特卖已结束，已为您切换下一场");
            }
        }

        lyhTick();
        window.setInterval(lyhTick, 1000);
    }

    /* ---------------- 3. 限时特卖柱状图（各场次抢购进度） ---------------- */
    function lyhInitChart(data) {
        var box = document.querySelector(".lin_yihan-chart-js");
        if (!box) {
            return;
        }
        box.innerHTML = data.sessions.map(function (item) {
            var height = Math.round(item.progress * 0.9 + 20);
            return ''
                + '<a class="lin_yihan-chart-item" href="flashsale.html" title="' + LYH.escape(item.name)
                + " 已抢 " + item.progress + '%">'
                + '  <span class="lin_yihan-chart-bar" style="height:' + height + 'px"></span>'
                + "  <span>" + LYH.escape(item.name.replace("专场", "")) + "</span>"
                + "</a>";
        }).join("");
    }

    /* ---------------- 4. 分类入口 ---------------- */
    function lyhInitCates(list) {
        var box = document.querySelector(".lin_yihan-cate-nav-js");
        if (!box) {
            return;
        }
        box.innerHTML = list.map(function (item) {
            return ''
                + '<a href="list.html?cate=' + LYH.escape(item.id) + '">'
                + '  <img src="' + LYH.escape(item.icon) + '" alt="' + LYH.escape(item.name) + '">'
                + "  <span>" + LYH.escape(item.name) + "</span>"
                + "</a>";
        }).join("");
    }

    /* ---------------- 5. 正在疯抢榜单 ---------------- */
    function lyhInitNotice(list) {
        var box = document.querySelector(".lin_yihan-notice-list-js");
        if (!box) {
            return;
        }
        box.innerHTML = list.slice(0, 3).map(function (item) {
            return ''
                + '<a class="lin_yihan-notice-item" href="detail.html?id=' + LYH.escape(item.id) + '">'
                + '  <img src="' + LYH.escape(item.image) + '" alt="' + LYH.escape(item.title) + '">'
                + '  <span class="lin_yihan-notice-item-info">'
                + '    <span class="lin_yihan-notice-item-name lin_yihan-ellipsis">' + LYH.escape(item.title) + "</span>"
                + '    <span class="lin_yihan-notice-item-price">¥' + LYH.money(item.price) + "</span>"
                + "  </span>"
                + "</a>";
        }).join("");
    }

    /* ---------------- 6. 品牌墙 ---------------- */
    function lyhInitBrands(list) {
        var box = document.querySelector(".lin_yihan-brand-wall-js");
        if (!box) {
            return;
        }
        box.innerHTML = list.slice(0, 8).map(function (item) {
            return ''
                + '<a class="lin_yihan-brand-item" href="brand.html?id=' + LYH.escape(item.id) + '">'
                + '  <span class="lin_yihan-brand-logo">' + LYH.escape(item.name) + "</span>"
                + "  <small>" + LYH.escape(item.discount) + "</small>"
                + "</a>";
        }).join("");
    }

    /* ---------------- 7. 爆款推荐（网页元素2 商品卡片） ---------------- */
    function lyhInitHot(list) {
        var box = document.querySelector(".lin_yihan-hot-list-js");
        window.LYH_GOODS_TITLES = list.map(function (item) {
            return item.title;
        }).concat(window.LYH_GOODS_TITLES || []);
        LYH.renderGoods(box, list.slice(0, 10));
    }

    /* ---------------- 初始化 ---------------- */
    window.LYH_GOODS = [];

    LYH.skeleton(document.querySelector(".lin_yihan-hot-list-js"), 10);

    LYH.fetchJson("banners.json").then(function (res) {
        lyhInitBanner(res.data);
    });

    LYH.fetchJson("categories.json").then(function (res) {
        lyhInitCates(res.data);
    });

    LYH.fetchJson("flashsale.json").then(function (res) {
        lyhInitChart(res.data);
    });

    LYH.fetchJson("goods-hot.json").then(function (res) {
        window.LYH_GOODS = res.data;
        lyhInitHot(res.data);
        lyhInitNotice(res.data);
    });

    LYH.fetchJson("brands.json").then(function (res) {
        lyhInitBrands(res.data);
    });

    lyhInitCountdown();

    /* 加入购物车：从本地缓存或接口数据中按 ID 查找商品 */
    LYH.initAddDelegate(function (id) {
        var found = (window.LYH_GOODS || []).filter(function (item) {
            return item.id === id;
        })[0];
        if (found) {
            return Promise.resolve(found);
        }
        return LYH.fetchJson("goods.json").then(function (res) {
            return (res.data.list || []).filter(function (item) {
                return item.id === id;
            })[0];
        });
    });
})();
