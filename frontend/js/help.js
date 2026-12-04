/* ==========================================================================
   唯品会特卖商城 · 帮助中心脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04　大模型：DeepSeek-V4.1-Flash
   JavaScript 效果：帮助分类渲染、常见问题折叠面板（手风琴）、
                  关键词实时筛选问题
   ========================================================================== */
(function () {
    "use strict";

    var lyhFaq = [];
    var lyhKeyword = "";

    function lyhRenderCates(list) {
        var box = document.querySelector(".lyh-help-cate-js");
        box.innerHTML = list.map(function (item) {
            return ''
                + '<a href="javascript:;">'
                + LYH.icon(item.icon)
                + "  <span><b>" + LYH.escape(item.name) + "</b><small>" + LYH.escape(item.desc) + "</small></span>"
                + "</a>";
        }).join("");
    }

    function lyhRenderFaq() {
        var box = document.querySelector(".lyh-faq-js");
        var keyword = lyhKeyword.trim();
        var list = lyhFaq.filter(function (item) {
            return !keyword || (item.q + item.a).indexOf(keyword) > -1;
        });

        if (!list.length) {
            box.innerHTML = '<p class="lyh-empty">没有找到相关问题，可以换个关键词，或联系在线客服。</p>';
            return;
        }

        box.innerHTML = list.map(function (item, index) {
            return ''
                + '<div class="lyh-faq-item' + (index === 0 && !keyword ? " lyh-faq-on" : "") + '">'
                + '  <button type="button" class="lyh-faq-q">'
                + "    <span>" + LYH.escape(item.q) + "</span>"
                + LYH.icon("down")
                + "  </button>"
                + '  <div class="lyh-faq-a">' + LYH.escape(item.a) + "</div>"
                + "</div>";
        }).join("");
    }

    function lyhBind() {
        var box = document.querySelector(".lyh-faq-js");
        box.addEventListener("click", function (event) {
            var q = event.target.closest(".lyh-faq-q");
            if (!q) {
                return;
            }
            var item = q.parentNode;
            var on = item.classList.contains("lyh-faq-on");
            Array.prototype.forEach.call(box.children, function (node) {
                node.classList.remove("lyh-faq-on");
            });
            item.classList.toggle("lyh-faq-on", !on);
        });

        var search = document.querySelector(".lyh-help-search-js");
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
