/* ==========================================================================
   唯品会特卖商城 · 栏目页脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04　大模型：DeepSeek-V4.1-Flash
   JavaScript 效果：分类/品牌/价格/折扣多条件筛选、四种排序、分页切换、
                  搜索关键词过滤（数据全部来自 fetch 接口）
   ========================================================================== */
(function () {
    "use strict";

    var lyhPageSize = 12;
    var lyhAllGoods = [];
    var lyhCates = [];
    var lyhState = {
        cate: LYH.query("cate") || "all",
        brand: "all",
        price: LYH.query("price") || "all",
        discount: "all",
        sort: LYH.query("sort") || "default",
        keyword: LYH.query("keyword") || "",
        page: 1
    };

    var lyhPriceRanges = [
        { id: "all", name: "全部" },
        { id: "0-99", name: "99 元以下" },
        { id: "99-199", name: "99 - 199 元" },
        { id: "199-499", name: "199 - 499 元" },
        { id: "499-9999", name: "499 元以上" }
    ];

    var lyhDiscountRanges = [
        { id: "all", name: "全部" },
        { id: "0-2", name: "2 折以下" },
        { id: "2-3", name: "2 - 3 折" },
        { id: "3-5", name: "3 - 5 折" },
        { id: "5-10", name: "5 折以上" }
    ];

    var lyhSorts = [
        { id: "default", name: "综合" },
        { id: "sales", name: "销量" },
        { id: "priceAsc", name: "价格" },
        { id: "discount", name: "折扣" }
    ];

    function lyhOptionList(box, list, current, onPick, key) {
        if (!box) {
            return;
        }
        box.innerHTML = list.map(function (item) {
            return '<button type="button" class="lyh-filter-opt'
                + (item.id === current ? " lyh-filter-opt-on" : "")
                + '" data-lyh-opt="' + LYH.escape(item.id) + '" data-lyh-key="' + key + '">'
                + LYH.escape(item.name) + "</button>";
        }).join("");
    }

    function lyhNumber(value) {
        var num = parseFloat(String(value).replace(/[^\d.]/g, ""));
        return isNaN(num) ? 10 : num;
    }

    function lyhFiltered() {
        var list = lyhAllGoods.slice(0);
        var keyword = lyhState.keyword.trim().toLowerCase();
        var range;

        if (lyhState.cate !== "all") {
            list = list.filter(function (item) {
                return item.categoryId === lyhState.cate;
            });
        }
        if (lyhState.brand !== "all") {
            list = list.filter(function (item) {
                return item.brand === lyhState.brand;
            });
        }
        if (lyhState.price !== "all") {
            range = lyhState.price.split("-");
            list = list.filter(function (item) {
                return item.price >= Number(range[0]) && item.price < Number(range[1]);
            });
        }
        if (lyhState.discount !== "all") {
            range = lyhState.discount.split("-");
            list = list.filter(function (item) {
                var value = lyhNumber(item.discount);
                return value >= Number(range[0]) && value < Number(range[1]);
            });
        }
        if (keyword) {
            list = list.filter(function (item) {
                return (item.title + item.brand + item.categoryName).toLowerCase().indexOf(keyword) > -1;
            });
        }

        if (lyhState.sort === "sales") {
            list.sort(function (a, b) { return b.sales - a.sales; });
        } else if (lyhState.sort === "priceAsc") {
            list.sort(function (a, b) { return a.price - b.price; });
        } else if (lyhState.sort === "discount") {
            list.sort(function (a, b) { return lyhNumber(a.discount) - lyhNumber(b.discount); });
        }
        return list;
    }

    function lyhRenderBrands() {
        var box = document.querySelector(".lyh-filter-brand-js");
        var pool = lyhAllGoods.filter(function (item) {
            return lyhState.cate === "all" || item.categoryId === lyhState.cate;
        });
        var names = ["all"];
        pool.forEach(function (item) {
            if (names.indexOf(item.brand) === -1) {
                names.push(item.brand);
            }
        });
        var list = names.map(function (name) {
            return { id: name, name: name === "all" ? "全部" : name };
        });
        lyhOptionList(box, list.slice(0, 13), lyhState.brand, null, "brand");
    }

    function lyhRenderCates() {
        var box = document.querySelector(".lyh-filter-cate-js");
        var list = [{ id: "all", name: "全部" }].concat(lyhCates.map(function (item) {
            return { id: item.id, name: item.name };
        }));
        lyhOptionList(box, list, lyhState.cate, null, "cate");
    }

    function lyhRenderSorts() {
        var box = document.querySelector(".lyh-sort-list-js");
        if (!box) {
            return;
        }
        box.innerHTML = lyhSorts.map(function (item) {
            var arrow = "";
            if (item.id === "priceAsc") {
                arrow = '<svg class="lyh-icon" aria-hidden="true"><use href="#lyh-i-up"></use></svg>';
            }
            return '<button type="button" class="lyh-sort-item'
                + (item.id === lyhState.sort ? " lyh-sort-on" : "")
                + '" data-lyh-sort="' + item.id + '">' + item.name + arrow + "</button>";
        }).join("");
    }

    function lyhRenderPager(total) {
        var box = document.querySelector(".lyh-pager-js");
        if (!box) {
            return;
        }
        var pages = Math.max(1, Math.ceil(total / lyhPageSize));
        if (lyhState.page > pages) {
            lyhState.page = pages;
        }
        var html = '<span class="lyh-pager-total">第 ' + lyhState.page + " / " + pages + " 页</span>";
        html += '<button type="button" class="lyh-pager-btn'
            + (lyhState.page === 1 ? " lyh-pager-disabled" : "")
            + '" data-lyh-page="' + (lyhState.page - 1) + '">上一页</button>';
        var i;
        for (i = 1; i <= pages; i++) {
            html += '<button type="button" class="lyh-pager-btn'
                + (i === lyhState.page ? " lyh-pager-on" : "")
                + '" data-lyh-page="' + i + '">' + i + "</button>";
        }
        html += '<button type="button" class="lyh-pager-btn'
            + (lyhState.page === pages ? " lyh-pager-disabled" : "")
            + '" data-lyh-page="' + (lyhState.page + 1) + '">下一页</button>';
        box.innerHTML = html;
    }

    function lyhRender() {
        var list = lyhFiltered();
        var start = (lyhState.page - 1) * lyhPageSize;
        var pageList = list.slice(start, start + lyhPageSize);
        var box = document.querySelector(".lyh-list-js");
        var totalNode = document.querySelector(".lyh-sort-total-js");
        var cateNode = document.querySelector(".lyh-crumb-cate-js");

        if (totalNode) {
            totalNode.textContent = list.length;
        }
        if (cateNode) {
            var cate = lyhCates.filter(function (item) {
                return item.id === lyhState.cate;
            })[0];
            cateNode.textContent = lyhState.keyword
                ? "搜索“" + lyhState.keyword + "”"
                : (cate ? cate.name : "全部商品");
        }
        window.LYH_GOODS_TITLES = lyhAllGoods.map(function (item) { return item.title; });

        if (!pageList.length) {
            LYH.empty(box, "images/empty-cart.svg", "没有找到符合条件的商品，换个筛选条件试试", "重置筛选", "list.html");
        } else {
            LYH.renderGoods(box, pageList);
        }
        lyhRenderPager(list.length);
    }

    function lyhBind() {
        var filter = document.querySelector(".lyh-filter");
        if (filter) {
            filter.addEventListener("click", function (event) {
                var btn = event.target.closest("[data-lyh-opt]");
                if (!btn) {
                    return;
                }
                var key = btn.getAttribute("data-lyh-key");
                lyhState[key] = btn.getAttribute("data-lyh-opt");
                if (key === "cate") {
                    lyhState.brand = "all";
                    lyhRenderBrands();
                }
                lyhState.page = 1;
                Array.prototype.forEach.call(filter.querySelectorAll('[data-lyh-key="' + key + '"]'), function (node) {
                    node.classList.toggle("lyh-filter-opt-on", node === btn);
                });
                lyhRender();
            });
        }

        var sortBox = document.querySelector(".lyh-sort-list-js");
        if (sortBox) {
            sortBox.addEventListener("click", function (event) {
                var btn = event.target.closest("[data-lyh-sort]");
                if (!btn) {
                    return;
                }
                lyhState.sort = btn.getAttribute("data-lyh-sort");
                lyhState.page = 1;
                lyhRenderSorts();
                lyhRender();
            });
        }

        var pager = document.querySelector(".lyh-pager-js");
        if (pager) {
            pager.addEventListener("click", function (event) {
                var btn = event.target.closest("[data-lyh-page]");
                if (!btn || btn.classList.contains("lyh-pager-disabled")) {
                    return;
                }
                lyhState.page = Number(btn.getAttribute("data-lyh-page"));
                lyhRender();
                window.scrollTo({ top: 260, behavior: "smooth" });
            });
        }
    }

    function lyhInitNavCate() {
        Array.prototype.forEach.call(document.querySelectorAll("[data-lyh-nav-cate]"), function (node) {
            if (node.getAttribute("data-lyh-nav-cate") === lyhState.cate) {
                node.classList.add("lyh-nav-active");
            }
        });
    }

    /* ---------------- 初始化 ---------------- */
    LYH.skeleton(document.querySelector(".lyh-list-js"), 10);
    LYH.initAddDelegate(function (id) {
        return Promise.resolve(lyhAllGoods.filter(function (item) {
            return item.id === id;
        })[0]);
    });

    Promise.all([LYH.fetchJson("goods.json"), LYH.fetchJson("categories.json")])
        .then(function (res) {
            lyhAllGoods = res[0].data.list;
            lyhCates = res[1].data;
            lyhRenderCates();
            lyhRenderBrands();
            lyhRenderSorts();
            lyhInitNavCate();
            lyhBind();
            lyhRender();

            if (lyhState.price !== "all") {
                lyhOptionList(document.querySelector(".lyh-filter-price-js"), lyhPriceRanges, lyhState.price, null, "price");
            } else {
                lyhOptionList(document.querySelector(".lyh-filter-price-js"), lyhPriceRanges, "all", null, "price");
            }
            lyhOptionList(document.querySelector(".lyh-filter-discount-js"), lyhDiscountRanges, "all", null, "discount");
        })
        .catch(function () {
            LYH.empty(document.querySelector(".lyh-list-js"), "images/empty-cart.svg", "商品数据加载失败，请稍后重试", "返回首页", "index.html");
        });

    /* 价格与折扣选项在数据就绪前先渲染，避免面板空白 */
    lyhOptionList(document.querySelector(".lyh-filter-price-js"), lyhPriceRanges, lyhState.price, null, "price");
    lyhOptionList(document.querySelector(".lyh-filter-discount-js"), lyhDiscountRanges, "all", null, "discount");
})();
