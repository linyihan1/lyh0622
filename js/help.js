/* ==========================================================================
   唯品会特卖商城 · 帮助中心脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   JavaScript 效果：帮助分类渲染、常见问题折叠面板（手风琴）、
                  关键词实时筛选问题
   ========================================================================== */
(function () {
    "use strict";

    var lyhFaq = [];
    var lyhKeyword = "";

    function lyhRenderCates(list) {
        var box = document.querySelector(".lin_yihan-help-cate-js");
        box.innerHTML = list.map(function (item) {
            return ''
                + '<a href="javascript:;">'
                + LYH.icon(item.icon)
                + "  <span><b>" + LYH.escape(item.name) + "</b><small>" + LYH.escape(item.desc) + "</small></span>"
                + "</a>";
        }).join("");
    }

    function lyhRenderFaq() {
        var box = document.querySelector(".lin_yihan-faq-js");
        var keyword = lyhKeyword.trim();
        var list = lyhFaq.filter(function (item) {
            return !keyword || (item.q + item.a).indexOf(keyword) > -1;
        });

        if (!list.length) {
            box.innerHTML = '<p class="lin_yihan-empty">没有找到相关问题，可以换个关键词，或联系在线客服。</p>';
            return;
        }

        box.innerHTML = list.map(function (item, index) {
            return ''
                + '<div class="lin_yihan-faq-item' + (index === 0 && !keyword ? " lin_yihan-faq-on" : "") + '">'
                + '  <button type="button" class="lin_yihan-faq-q">'
                + "    <span>" + LYH.escape(item.q) + "</span>"
                + LYH.icon("down")
                + "  </button>"
                + '  <div class="lin_yihan-faq-a">' + LYH.escape(item.a) + "</div>"
                + "</div>";
        }).join("");
    }

    function lyhBind() {
        var box = document.querySelector(".lin_yihan-faq-js");
        box.addEventListener("click", function (event) {
            var q = event.target.closest(".lin_yihan-faq-q");
            if (!q) {
                return;
            }
            var item = q.parentNode;
            var on = item.classList.contains("lin_yihan-faq-on");
            Array.prototype.forEach.call(box.children, function (node) {
                node.classList.remove("lin_yihan-faq-on");
            });
            item.classList.toggle("lin_yihan-faq-on", !on);
        });

        var search = document.querySelector(".lin_yihan-help-search-js");
        search.addEventListener("input", function () {
            lyhKeyword = search.value;
            lyhRenderFaq();
        });
    }

    LYH.fetchJson("help.json").then(function (res) {
        lyhFaq = res.data.faq;
        lyhRenderCates(res.data.cates);
        lyhRenderFaq();
        lyhBind();
    }).catch(function () {
        LYH.toast("帮助内容加载失败，请稍后重试", "error");
    });
})();
