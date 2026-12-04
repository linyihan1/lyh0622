/* ==========================================================================
   唯品会特卖商城 · 限时特卖页脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   JavaScript 效果：场次切换、每场独立倒计时、抢购进度条动画、
                  场次商品渲染与加入购物车
   ========================================================================== */
(function () {
    "use strict";

    /* 场次与商品分类的对应关系（用于切换场次时筛选商品） */
    var lyhSessionCates = {
        s1: ["woman", "man"],
        s2: ["beauty"],
        s3: ["shoes"],
        s4: ["home", "digital", "baby", "food"]
    };

    var lyhSessions = [];
    var lyhGoods = [];
    var lyhCurrent = "s1";
    var lyhEndTime = 0;

    function lyhSessionById(id) {
        return lyhSessions.filter(function (item) {
            return item.id === id;
        })[0] || lyhSessions[0];
    }

    function lyhRenderSessions() {
        var box = document.querySelector(".lin_yihan-session-list-js");
        if (!box) {
            return;
        }
        box.innerHTML = lyhSessions.map(function (item) {
            return '<button type="button" class="lin_yihan-session-item'
                + (item.id === lyhCurrent ? " lin_yihan-session-on" : "")
                + '" data-lin_yihan-session="' + LYH.escape(item.id) + '">'
                + "  <b>" + LYH.escape(item.time) + "</b>"
                + "  <small>" + LYH.escape(item.state) + "</small>"
                + "</button>";
        }).join("");
    }

    function lyhRenderProgress() {
        var box = document.querySelector(".lin_yihan-session-progress-list-js");
        if (!box) {
            return;
        }
        box.innerHTML = lyhSessions.map(function (item) {
            return '<span class="lin_yihan-filter-opt' + (item.id === lyhCurrent ? " lin_yihan-filter-opt-on" : "")
                + '" data-lin_yihan-session="' + LYH.escape(item.id) + '">'
                + LYH.escape(item.name) + " · 已抢 " + item.progress + "%</span>";
        }).join("");
    }

    function lyhRenderGoods() {
        var box = document.querySelector(".lin_yihan-flash-list-js");
        var cates = lyhSessionCates[lyhCurrent] || [];
        var list = lyhGoods.filter(function (item) {
            return cates.indexOf(item.categoryId) > -1;
        }).slice(0, 10);
        window.LYH_GOODS_TITLES = lyhGoods.map(function (item) { return item.title; });

        if (!list.length) {
            LYH.empty(box, "images/empty-cart.svg", "本场商品已抢完，看看其他场次吧", "返回首页", "index.html");
            return;
        }

        box.innerHTML = list.map(function (item, index) {
            var sold = 35 + ((index * 17 + item.price) % 60);
            return ''
                + '<div class="lin_yihan-flash-goods">'
                + LYH.card(item)
                + '  <div class="lin_yihan-flash-progress">'
                + '    <div class="lin_yihan-progress"><div class="lin_yihan-progress-bar" style="width:'
                + Math.min(sold, 96) + '%"></div></div>'
                + '    <p class="lin_yihan-progress-text">已抢 ' + Math.min(sold, 96) + "% · 仅剩 " + item.stock + " 件</p>"
                + "  </div>"
                + "</div>";
        }).join("");
    }

    function lyhPad(num) {
        return num < 10 ? "0" + num : String(num);
    }

    function lyhStartCountdown() {
        var hourNode = document.querySelector(".lin_yihan-session-hour-js");
        var minNode = document.querySelector(".lin_yihan-session-min-js");
        var secNode = document.querySelector(".lin_yihan-session-sec-js");
        if (!hourNode) {
            return;
        }

        function lyhTick() {
            var diff = Math.max(0, lyhEndTime - new Date().getTime());
            hourNode.textContent = lyhPad(Math.floor(diff / 3600000));
            minNode.textContent = lyhPad(Math.floor(diff % 3600000 / 60000));
            secNode.textContent = lyhPad(Math.floor(diff % 60000 / 1000));
            if (diff <= 0) {
                lyhEndTime = new Date().getTime() + 2 * 60 * 60 * 1000;
                LYH.toast("本场已结束，已自动切换到下一场");
                var index = lyhSessions.map(function (item) { return item.id; }).indexOf(lyhCurrent);
                lyhCurrent = lyhSessions[(index + 1) % lyhSessions.length].id;
                lyhSwitch(lyhCurrent, false);
            }
        }

        lyhTick();
        window.setInterval(lyhTick, 1000);
    }

    function lyhSwitch(id, notify) {
        var session = lyhSessionById(id);
        lyhCurrent = session.id;
        lyhEndTime = new Date().getTime() + 2 * 60 * 60 * 1000;
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-session-name-js"), function (node) {
            node.textContent = session.name;
        });
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-session-tip-js"), function (node) {
            node.textContent = session.state + " · 全场低至 1 折起";
        });
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-session-progress-text-js"), function (node) {
            node.textContent = session.name + " 已抢 " + session.progress + "%";
        });
        var bar = document.querySelector(".lin_yihan-session-progress-js");
        if (bar) {
            bar.innerHTML = '<div class="lin_yihan-progress-bar" style="width:' + session.progress + '%"></div>';
        }
        lyhRenderSessions();
        lyhRenderProgress();
        lyhRenderGoods();
        if (notify) {
            LYH.toast("已切换到 " + session.time + " " + session.name);
        }
    }

    function lyhBind() {
        document.addEventListener("click", function (event) {
            var node = event.target.closest("[data-lin_yihan-session]");
            if (!node) {
                return;
            }
            lyhSwitch(node.getAttribute("data-lin_yihan-session"), true);
        });
    }

    /* ---------------- 初始化 ---------------- */
    LYH.skeleton(document.querySelector(".lin_yihan-flash-list-js"), 10);
    LYH.initAddDelegate(function (id) {
        return Promise.resolve(lyhGoods.filter(function (item) {
            return item.id === id;
        })[0]);
    });

    LYH.fetchJson("flashsale.json").then(function (res) {
        lyhSessions = res.data.sessions;
        lyhGoods = res.data.goods;
        lyhBind();
        lyhSwitch(lyhSessions[0].id, false);
        lyhStartCountdown();
    }).catch(function () {
        LYH.toast("限时特卖数据加载失败", "error");
    });
})();
