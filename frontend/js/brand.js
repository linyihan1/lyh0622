/* ==========================================================================
   唯品会特卖商城 · 品牌特卖脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04　大模型：DeepSeek-V4.1-Flash
   JavaScript 效果：品牌墙渲染、点击品牌筛选该品牌商品、品牌搜索、
                  热度排序、加入购物车
   ========================================================================== */
(function () {
    "use strict";

    var lyhBrands = [];
    var lyhGoods = [];
    var lyhCurrent = LYH.query("id") || "";
    var lyhKeyword = "";
    var lyhSortHot = true;

    function lyhRenderWall() {
        var box = document.querySelector(".lyh-brand-wall-js");
        if (!box) {
            return;
        }
        var list = lyhBrands.filter(function (item) {
            if (!lyhKeyword) {
                return true;
            }
            return (item.name + item.cn).toLowerCase().indexOf(lyhKeyword.toLowerCase()) > -1;
        });
        if (!list.length) {
            box.innerHTML = '<p class="lyh-filter-label">没有匹配的品牌，试试其他关键词</p>';
            return;
        }
        box.innerHTML = list.map(function (item) {
            return ''
                + '<button type="button" class="lyh-brand-item'
                + (item.name === lyhCurrent ? " lyh-brand-item-on" : "")
                + '" data-lyh-brand="' + LYH.escape(item.name) + '">'
                + '  <span class="lyh-brand-logo">' + LYH.escape(item.name) + "</span>"
                + "  <small>" + LYH.escape(item.cn) + " · " + LYH.escape(item.discount) + "</small>"
                + "</button>";
        }).join("");
    }

    function lyhRenderGoods() {
        var box = document.querySelector(".lyh-brand-goods-js");
        var titleBox = document.querySelector(".lyh-brand-title-js");
        var list = lyhGoods.slice(0);

        if (lyhCurrent) {
            list = list.filter(function (item) {
                return item.brand === lyhCurrent;
            });
        }
        if (lyhSortHot) {
            list.sort(function (a, b) { return b.sales - a.sales; });
        }
        window.LYH_GOODS_TITLES = lyhGoods.map(function (item) { return item.title; });

        if (titleBox) {
            titleBox.textContent = lyhCurrent ? lyhCurrent + " 在售商品" : "全部品牌热卖商品";
        }
        if (!list.length) {
            LYH.empty(box, "images/empty-cart.svg", "该品牌暂无在售商品，换个品牌看看", "查看全部", "brand.html");
            return;
        }
        LYH.renderGoods(box, list.slice(0, 15));
    }

    function lyhBind() {
        var wall = document.querySelector(".lyh-brand-wall-js");
        wall.addEventListener("click", function (event) {
            var node = event.target.closest("[data-lyh-brand]");
            if (!node) {
                return;
            }
            var name = node.getAttribute("data-lyh-brand");
            lyhCurrent = lyhCurrent === name ? "" : name;
            lyhRenderWall();
            lyhRenderGoods();
            LYH.toast(lyhCurrent ? "已筛选品牌：" + lyhCurrent : "已显示全部品牌商品");
        });

        var search = document.querySelector(".lyh-brand-search-js");
        if (search) {
            search.addEventListener("input", function () {
                lyhKeyword = search.value.trim();
                lyhRenderWall();
            });
        }

        var sortBtn = document.querySelector(".lyh-brand-sort-js");
        if (sortBtn) {
            sortBtn.addEventListener("click", function () {
                lyhSortHot = !lyhSortHot;
                sortBtn.classList.toggle("lyh-sort-on", lyhSortHot);
                sortBtn.textContent = lyhSortHot ? "按销量排序" : "按默认排序";
                lyhRenderGoods();
            });
        }
    }

    /* ---------------- 初始化 ---------------- */
    LYH.skeleton(document.querySelector(".lyh-brand-goods-js"), 10);
    LYH.initAddDelegate(function (id) {
        return Promise.resolve(lyhGoods.filter(function (item) {
            return item.id === id;
        })[0]);
    });

    Promise.all([LYH.fetchJson("brands.json"), LYH.fetchJson("goods.json")])
        .then(function (res) {
            lyhBrands = res[0].data;
            lyhGoods = res[1].data.list;
            lyhBind();
            lyhRenderWall();
            lyhRenderGoods();
        })
        .catch(function () {
            LYH.toast("品牌数据加载失败", "error");
        });
})();
