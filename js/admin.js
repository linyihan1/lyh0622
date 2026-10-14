/* ==========================================================================
   唯品会特卖商城 · 后台管理脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   JavaScript 效果：菜单面板切换、指标卡与图表渲染、商品搜索/筛选/分页、
                  商品新增与编辑弹窗、删除确认、上架下架状态切换、
                  订单与会员表格渲染
   ========================================================================== */
(function () {
    "use strict";

    var lyhGoods = [];
    var lyhTable = [];
    var lyhCates = [];
    var lyhStatus = {};
    var lyhPage = 1;
    var lyhPageSize = 9;
    var lyhKeyword = "";
    var lyhCate = "all";
    var lyhTitles = {
        dashboard: "数据看板",
        goods: "商品管理",
        order: "订单管理",
        member: "会员管理"
    };

    /* ---------------- 菜单切换 ---------------- */
    function lyhInitMenu() {
        var menu = document.querySelector(".lyh-admin-menu-js");
        menu.addEventListener("click", function (event) {
            var node = event.target.closest("[data-lyh-admin]");
            if (!node) {
                return;
            }
            var name = node.getAttribute("data-lyh-admin");
            Array.prototype.forEach.call(menu.children, function (item) {
                item.classList.toggle("lyh-admin-menu-on", item === node);
            });
            Array.prototype.forEach.call(document.querySelectorAll("[data-lyh-admin-box]"), function (box) {
                box.classList.toggle("lyh-hidden", box.getAttribute("data-lyh-admin-box") !== name);
            });
            Array.prototype.forEach.call(document.querySelectorAll(".lyh-admin-title-js"), function (title) {
                title.textContent = lyhTitles[name] || "数据看板";
            });
        });
    }

    /* ---------------- 指标卡 ---------------- */
    function lyhRenderKpi(list) {
        var box = document.querySelector(".lyh-admin-stats-js");
        var icons = ["chart", "list", "user", "refund"];
        box.innerHTML = list.map(function (item, index) {
            return ''
                + '<div class="lyh-admin-stat">'
                + '  <div class="lyh-admin-stat-head"><span>' + LYH.escape(item.name) + "</span>"
                + LYH.icon(icons[index % icons.length]) + "</div>"
                + '  <div class="lyh-admin-stat-num">' + LYH.escape(item.value) + "</div>"
                + '  <p class="lyh-admin-stat-trend' + (item.up ? "" : " lyh-admin-stat-down") + '">'
                + (item.up ? "▲ " : "▼ ") + LYH.escape(item.trend) + " 较昨日</p>"
                + "</div>";
        }).join("");
    }

    /* ---------------- 柱状图 ---------------- */
    function lyhRenderBar(list) {
        var box = document.querySelector(".lyh-bar-chart-js");
        var max = Math.max.apply(null, list.map(function (item) { return item.value; }));
        box.innerHTML = list.map(function (item) {
            var height = Math.round(item.value / max * 100);
            return ''
                + '<div class="lyh-bar-chart-item" title="' + item.day + " 销售额 ¥" + LYH.money(item.amount) + '">'
                + '  <span class="lyh-bar-chart-num">' + Math.round(item.amount / 1000) + "k</span>"
                + '  <span class="lyh-bar-chart-col" style="height:' + height + '%"></span>'
                + "  <span>" + LYH.escape(item.day) + "</span>"
                + "</div>";
        }).join("");
    }

    /* ---------------- 环形图 ---------------- */
    function lyhRenderDonut(list) {
        var ring = document.querySelector(".lyh-donut-ring-js");
        var legend = document.querySelector(".lyh-donut-legend-js");
        var start = 0;
        var stops = list.map(function (item) {
            var end = start + item.value * 3.6;
            var stop = item.color + " " + start.toFixed(1) + "deg " + end.toFixed(1) + "deg";
            start = end;
            return stop;
        });
        ring.style.background = "conic-gradient(" + stops.join(",") + ")";
        legend.innerHTML = list.map(function (item) {
            return '<li><span><i style="background:' + item.color + '"></i>' + LYH.escape(item.name) + "</span><b>"
                + item.value + "%</b></li>";
        }).join("");
    }

    /* ---------------- 商品表格 ---------------- */
    function lyhFiltered() {
        var keyword = lyhKeyword.trim().toLowerCase();
        return lyhTable.filter(function (item) {
            var matchKeyword = !keyword
                || (item.title + item.brand).toLowerCase().indexOf(keyword) > -1;
            var matchCate = lyhCate === "all" || item.categoryId === lyhCate;
            return matchKeyword && matchCate;
        });
    }

    function lyhRenderTable() {
        var list = lyhFiltered();
        var start = (lyhPage - 1) * lyhPageSize;
        var pageList = list.slice(start, start + lyhPageSize);
        var tbody = document.querySelector(".lyh-admin-tbody-js");

        if (!pageList.length) {
            tbody.innerHTML = '<tr><td colspan="8" class="lyh-text-center">没有符合条件的商品</td></tr>';
        } else {
            tbody.innerHTML = pageList.map(function (item) {
                var on = lyhStatus[item.id] !== false;
                return ''
                    + "<tr>"
                    + '  <td><div class="lyh-table-goods">'
                    + '    <img src="' + LYH.escape(item.image) + '" alt="商品图">'
                    + '    <span><b>' + LYH.escape(item.id) + "</b><br>"
                    + '      <span class="lyh-ellipsis" style="display:block;max-width:260px">'
                    + LYH.escape(item.title) + "</span></span>"
                    + "  </div></td>"
                    + "  <td>" + LYH.escape(item.brand) + "</td>"
                    + "  <td>" + LYH.escape(item.categoryName) + "</td>"
                    + '  <td class="lyh-price">¥' + LYH.money(item.price) + "</td>"
                    + "  <td>" + LYH.escape(item.discount) + "</td>"
                    + "  <td>" + LYH.money(item.stock) + "</td>"
                    + '  <td><span class="lyh-badge ' + (on ? "lyh-badge-on" : "lyh-badge-off") + '">'
                    + (on ? "上架中" : "已下架") + "</span></td>"
                    + '  <td><div class="lyh-admin-op">'
                    + '    <span data-lyh-edit="' + LYH.escape(item.id) + '">编辑</span>'
                    + '    <span data-lyh-toggle="' + LYH.escape(item.id) + '">' + (on ? "下架" : "上架") + "</span>"
                    + '    <span class="lyh-admin-op-del" data-lyh-remove="' + LYH.escape(item.id) + '">删除</span>'
                    + "  </div></td>"
                    + "</tr>";
            }).join("");
        }
        lyhRenderPager(list.length);
    }

    function lyhRenderPager(total) {
        var box = document.querySelector(".lyh-admin-pager-js");
        var pages = Math.max(1, Math.ceil(total / lyhPageSize));
        if (lyhPage > pages) {
            lyhPage = pages;
        }
        var html = '<span class="lyh-pager-total">共 ' + total + " 条 / " + pages + " 页</span>";
        html += '<button type="button" class="lyh-pager-btn' + (lyhPage === 1 ? " lyh-pager-disabled" : "")
            + '" data-lyh-page="' + (lyhPage - 1) + '">上一页</button>';
        var i;
        for (i = 1; i <= pages; i++) {
            html += '<button type="button" class="lyh-pager-btn' + (i === lyhPage ? " lyh-pager-on" : "")
                + '" data-lyh-page="' + i + '">' + i + "</button>";
        }
        html += '<button type="button" class="lyh-pager-btn' + (lyhPage === pages ? " lyh-pager-disabled" : "")
            + '" data-lyh-page="' + (lyhPage + 1) + '">下一页</button>';
        box.innerHTML = html;
    }

    function lyhRenderCateSelect() {
        var box = document.querySelector(".lyh-admin-cate-js");
        box.innerHTML = '<option value="all">全部分类</option>' + lyhCates.map(function (item) {
            return '<option value="' + LYH.escape(item.id) + '">' + LYH.escape(item.name) + "</option>";
        }).join("");
    }

    /* ---------------- 商品弹窗（新增 / 编辑） ---------------- */
    function lyhOpenGoodsModal(goods) {
        var isEdit = !!goods;
        var item = goods || {
            id: "VIP" + (2000 + lyhTable.length + 1),
            title: "",
            brand: "",
            categoryId: lyhCates[0].id,
            price: 99,
            originPrice: 299,
            stock: 100,
            image: "images/goods/g-01.svg"
        };
        var mask = document.createElement("div");
        mask.className = "lyh-modal-mask";
        mask.innerHTML = ''
            + '<div class="lyh-modal">'
            + '  <div class="lyh-modal-head"><span>' + (isEdit ? "编辑商品" : "新增商品") + "</span>"
            + '    <button type="button" class="lyh-modal-close" data-lyh-close>&times;</button></div>'
            + '  <div class="lyh-modal-body">'
            + '    <div class="lyh-form-item"><div class="lyh-form-label"><em>*</em>商品名称</div>'
            + '      <div class="lyh-form-ctrl"><input type="text" class="lyh-input" data-lyh-modal="title" value="'
            + LYH.escape(item.title) + '"></div></div>'
            + '    <div class="lyh-form-item"><div class="lyh-form-label">品牌</div>'
            + '      <div class="lyh-form-ctrl"><input type="text" class="lyh-input" data-lyh-modal="brand" value="'
            + LYH.escape(item.brand) + '"></div></div>'
            + '    <div class="lyh-form-item"><div class="lyh-form-label">商品分类</div>'
            + '      <div class="lyh-form-ctrl"><select class="lyh-select" data-lyh-modal="categoryId">'
            + lyhCates.map(function (cate) {
                return '<option value="' + cate.id + '"' + (cate.id === item.categoryId ? " selected" : "") + ">"
                    + cate.name + "</option>";
            }).join("")
            + "      </select></div></div>"
            + '    <div class="lyh-form-item"><div class="lyh-form-label"><em>*</em>特卖价</div>'
            + '      <div class="lyh-form-ctrl"><input type="number" class="lyh-input" data-lyh-modal="price" value="'
            + item.price + '"></div></div>'
            + '    <div class="lyh-form-item"><div class="lyh-form-label">原价</div>'
            + '      <div class="lyh-form-ctrl"><input type="number" class="lyh-input" data-lyh-modal="originPrice" value="'
            + item.originPrice + '"></div></div>'
            + '    <div class="lyh-form-item"><div class="lyh-form-label">库存</div>'
            + '      <div class="lyh-form-ctrl"><input type="number" class="lyh-input" data-lyh-modal="stock" value="'
            + item.stock + '"></div></div>'
            + "  </div>"
            + '  <div class="lyh-modal-foot">'
            + '    <button type="button" class="lyh-btn lyh-btn-gray" data-lyh-close>取消</button>'
            + '    <button type="button" class="lyh-btn lyh-btn-primary" data-lyh-ok>保存</button>'
            + "  </div>"
            + "</div>";
        document.body.appendChild(mask);

        mask.addEventListener("click", function (event) {
            if (event.target.closest("[data-lyh-close]") || event.target === mask) {
                mask.parentNode.removeChild(mask);
                return;
            }
            if (!event.target.closest("[data-lyh-ok]")) {
                return;
            }
            var data = {};
            Array.prototype.forEach.call(mask.querySelectorAll("[data-lyh-modal]"), function (ctrl) {
                data[ctrl.getAttribute("data-lyh-modal")] = ctrl.value;
            });
            if (!data.title.trim()) {
                LYH.toast("请填写商品名称", "error");
                return;
            }
            if (Number(data.price) <= 0 || Number(data.price) >= Number(data.originPrice)) {
                LYH.toast("特卖价需大于 0 且低于原价", "error");
                return;
            }
            var cate = lyhCates.filter(function (node) {
                return node.id === data.categoryId;
            })[0];
            var record = {
                id: item.id,
                title: data.title,
                brand: data.brand || "自营品牌",
                categoryId: data.categoryId,
                categoryName: cate ? cate.name : "女装",
                price: Number(data.price),
                originPrice: Number(data.originPrice),
                discount: (Number(data.price) / Number(data.originPrice) * 10).toFixed(1).replace(/\.0$/, "") + "折",
                stock: Number(data.stock) || 0,
                sales: 0,
                rating: 5,
                tags: ["新上架"],
                image: item.image
            };
            if (isEdit) {
                lyhTable = lyhTable.map(function (node) {
                    return node.id === item.id ? record : node;
                });
            } else {
                lyhTable.unshift(record);
                lyhPage = 1;
            }
            mask.parentNode.removeChild(mask);
            lyhRenderTable();
            LYH.toast(isEdit ? "商品已更新" : "商品已新增");
        });
    }

    /* ---------------- 删除确认 ---------------- */
    function lyhConfirmDelete(goods) {
        var mask = document.createElement("div");
        mask.className = "lyh-modal-mask";
        mask.innerHTML = ''
            + '<div class="lyh-modal">'
            + '  <div class="lyh-modal-head"><span>删除确认</span>'
            + '    <button type="button" class="lyh-modal-close" data-lyh-close>&times;</button></div>'
            + '  <div class="lyh-modal-body"><p>确定要删除商品「' + LYH.escape(goods.title) + "」吗？删除后不可恢复。</p></div>"
            + '  <div class="lyh-modal-foot">'
            + '    <button type="button" class="lyh-btn lyh-btn-gray" data-lyh-close>取消</button>'
            + '    <button type="button" class="lyh-btn lyh-btn-primary" data-lyh-ok>确认删除</button>'
            + "  </div>"
            + "</div>";
        document.body.appendChild(mask);
        mask.addEventListener("click", function (event) {
            if (event.target.closest("[data-lyh-close]") || event.target === mask) {
                mask.parentNode.removeChild(mask);
                return;
            }
            if (event.target.closest("[data-lyh-ok]")) {
                lyhTable = lyhTable.filter(function (node) {
                    return node.id !== goods.id;
                });
                mask.parentNode.removeChild(mask);
                lyhRenderTable();
                LYH.toast("商品已删除");
            }
        });
    }

    /* ---------------- 商品管理事件 ---------------- */
    function lyhInitGoodsBox() {
        var box = document.querySelector('[data-lyh-admin-box="goods"]');

        document.querySelector(".lyh-admin-search-btn-js").addEventListener("click", function () {
            lyhKeyword = document.querySelector(".lyh-admin-keyword-js").value;
            lyhPage = 1;
            lyhRenderTable();
        });
        document.querySelector(".lyh-admin-keyword-js").addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                lyhKeyword = event.target.value;
                lyhPage = 1;
                lyhRenderTable();
            }
        });
        document.querySelector(".lyh-admin-cate-js").addEventListener("change", function (event) {
            lyhCate = event.target.value;
            lyhPage = 1;
            lyhRenderTable();
        });
        document.querySelector(".lyh-admin-add-js").addEventListener("click", function () {
            lyhOpenGoodsModal(null);
        });

        box.addEventListener("click", function (event) {
            var node;
            if ((node = event.target.closest("[data-lyh-edit]"))) {
                var id = node.getAttribute("data-lyh-edit");
                lyhOpenGoodsModal(lyhTable.filter(function (item) {
                    return item.id === id;
                })[0]);
                return;
            }
            if ((node = event.target.closest("[data-lyh-toggle]"))) {
                var tid = node.getAttribute("data-lyh-toggle");
                lyhStatus[tid] = lyhStatus[tid] === false;
                lyhRenderTable();
                LYH.toast(lyhStatus[tid] ? "商品已上架" : "商品已下架");
                return;
            }
            if ((node = event.target.closest("[data-lyh-remove]"))) {
                var rid = node.getAttribute("data-lyh-remove");
                lyhConfirmDelete(lyhTable.filter(function (item) {
                    return item.id === rid;
                })[0]);
                return;
            }
            if ((node = event.target.closest("[data-lyh-page]"))) {
                if (node.classList.contains("lyh-pager-disabled")) {
                    return;
                }
                lyhPage = Number(node.getAttribute("data-lyh-page"));
                lyhRenderTable();
            }
        });
    }

    /* ---------------- 订单 / 会员表格 ---------------- */
    function lyhRenderOrders(list) {
        document.querySelector(".lyh-admin-order-js").innerHTML = list.map(function (order) {
            var count = order.goods.reduce(function (sum, item) {
                return sum + item.num;
            }, 0);
            return ""
                + "<tr><td>" + LYH.escape(order.id) + "</td>"
                + "<td>" + LYH.escape(order.time) + "</td>"
                + "<td>" + count + "</td>"
                + "<td class=\"lyh-price\">¥" + LYH.money(order.total) + "</td>"
                + "<td>" + LYH.escape(order.status) + "</td>"
                + '<td><div class="lyh-admin-op"><span>查看</span><span>发货</span></div></td></tr>';
        }).join("");
    }

    function lyhRenderMembers(list) {
        document.querySelector(".lyh-admin-member-js").innerHTML = list.map(function (item) {
            return ""
                + "<tr><td>" + LYH.escape(item.id) + "</td>"
                + "<td>" + LYH.escape(item.nickname) + "</td>"
                + "<td>" + LYH.escape(item.phone) + "</td>"
                + "<td>" + LYH.escape(item.level) + "</td>"
                + "<td>" + LYH.money(item.points) + "</td>"
                + "<td>" + item.orders + "</td>"
                + "<td class=\"lyh-price\">¥" + LYH.money(item.amount) + "</td>"
                + '<td><span class="lyh-badge ' + (item.status === "正常" ? "lyh-badge-on" : "lyh-badge-warn")
                + '">' + LYH.escape(item.status) + "</span></td></tr>";
        }).join("");
    }

    /* ---------------- 初始化 ---------------- */
    lyhInitMenu();
    lyhInitGoodsBox();

    Promise.all([
        LYH.fetchJson("admin-stats.json"),
        LYH.fetchJson("goods.json"),
        LYH.fetchJson("categories.json"),
        LYH.fetchJson("orders.json"),
        LYH.fetchJson("members.json")
    ]).then(function (res) {
        var stats = res[0].data;
        lyhGoods = res[1].data.list;
        lyhCates = res[2].data;
        lyhTable = stats.table.concat(lyhGoods.slice(12, 30));
        lyhTable.forEach(function (item, index) {
            lyhStatus[item.id] = index % 7 !== 3;
        });

        lyhRenderKpi(stats.kpi);
        lyhRenderBar(stats.weekSales);
        lyhRenderDonut(stats.categoryShare);
        lyhRenderCateSelect();
        lyhRenderTable();
        lyhRenderOrders(res[3].data);
        lyhRenderMembers(res[4].data);
    }).catch(function () {
        LYH.toast("后台数据加载失败，请稍后重试", "error");
    });
})();
