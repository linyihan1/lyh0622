/* ==========================================================================
   唯品会特卖商城 · 后台管理脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   JavaScript 效果：登录鉴权拦截、菜单面板切换、指标卡与图表渲染、
                  商品 / 订单 / 会员三个实体的搜索、分页、新增、编辑、删除，
                  数据来自 mock 接口并持久化到 localStorage
   ========================================================================== */
(function () {
    "use strict";

    /* 后台守卫：未登录直接跳转登录页 */
    if (!LYH.auth.requireLogin()) {
        return;
    }

    var lyhCates = [];
    var lyhData = {
        goods: [],
        order: [],
        member: []
    };
    var lyhView = {
        goods: { page: 1, size: 8, kw: "", cate: "all" },
        order: { page: 1, size: 8, kw: "" },
        member: { page: 1, size: 8, kw: "" }
    };
    var lyhStoreKeys = {
        goods: "lyh_admin_goods_v1",
        order: "lyh_admin_order_v1",
        member: "lyh_admin_member_v1"
    };
    var lyhBodies = {
        goods: ".lin_yihan-admin-goods-body-js",
        order: ".lin_yihan-admin-order-body-js",
        member: ".lin_yihan-admin-member-body-js"
    };
    var lyhTitles = {
        dashboard: "数据看板",
        goods: "商品管理",
        order: "订单管理",
        member: "会员管理"
    };

    /* ---------------- 本地存储（后台数据持久化） ---------------- */
    function lyhReadLocal(key, fallback) {
        try {
            var raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            return fallback;
        }
    }

    function lyhWriteLocal(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
            LYH.toast("本地存储写入失败，本次修改仅在当前页面生效", "error");
        }
    }

    function lyhSave(kind) {
        lyhWriteLocal(lyhStoreKeys[kind], lyhData[kind]);
    }

    function lyhToday() {
        var date = new Date();
        function pad(num) {
            return num < 10 ? "0" + num : String(num);
        }
        return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate())
            + " " + pad(date.getHours()) + ":" + pad(date.getMinutes());
    }

    /* ---------------- 受保护操作：统一 401 拦截 ---------------- */
    function lyhGuard(action) {
        LYH.auth.secureApi(action).catch(function (err) {
            if (err && err.code === 401) {
                LYH.auth.clear();
                LYH.toast("登录已失效，请重新登录", "error");
                window.setTimeout(function () {
                    window.location.replace("login.html?redirect=admin.html");
                }, 600);
                return;
            }
            LYH.toast("操作失败，请稍后重试", "error");
        });
    }

    /* ---------------- 菜单切换 ---------------- */
    function lyhInitMenu() {
        var menu = document.querySelector(".lin_yihan-admin-menu-js");
        menu.addEventListener("click", function (event) {
            var node = event.target.closest("[data-lin_yihan-admin]");
            if (!node) {
                return;
            }
            var name = node.getAttribute("data-lin_yihan-admin");
            Array.prototype.forEach.call(menu.children, function (item) {
                item.classList.toggle("lin_yihan-admin-menu-on", item === node);
            });
            Array.prototype.forEach.call(document.querySelectorAll("[data-lin_yihan-admin-box]"), function (box) {
                box.classList.toggle("lin_yihan-hidden", box.getAttribute("data-lin_yihan-admin-box") !== name);
            });
            Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-admin-title-js"), function (title) {
                title.textContent = lyhTitles[name] || "数据看板";
            });
        });
    }

    /* ---------------- 指标卡 / 柱状图 / 环形图 ---------------- */
    function lyhRenderKpi(list) {
        var box = document.querySelector(".lin_yihan-admin-stats-js");
        var icons = ["chart", "list", "user", "refund"];
        box.innerHTML = list.map(function (item, index) {
            return ''
                + '<div class="lin_yihan-admin-stat">'
                + '  <div class="lin_yihan-admin-stat-head"><span>' + LYH.escape(item.name) + "</span>"
                + LYH.icon(icons[index % icons.length]) + "</div>"
                + '  <div class="lin_yihan-admin-stat-num">' + LYH.escape(item.value) + "</div>"
                + '  <p class="lin_yihan-admin-stat-trend' + (item.up ? "" : " lin_yihan-admin-stat-down") + '">'
                + (item.up ? "▲ " : "▼ ") + LYH.escape(item.trend) + " 较昨日</p>"
                + "</div>";
        }).join("");
    }

    function lyhRenderBar(list) {
        var box = document.querySelector(".lin_yihan-bar-chart-js");
        var max = Math.max.apply(null, list.map(function (item) { return item.value; }));
        box.innerHTML = list.map(function (item) {
            var height = Math.round(item.value / max * 100);
            return ''
                + '<div class="lin_yihan-bar-chart-item" title="' + item.day + " 销售额 ¥" + LYH.money(item.amount) + '">'
                + '  <span class="lin_yihan-bar-chart-num">' + Math.round(item.amount / 1000) + "k</span>"
                + '  <span class="lin_yihan-bar-chart-col" style="height:' + height + '%"></span>'
                + "  <span>" + LYH.escape(item.day) + "</span>"
                + "</div>";
        }).join("");
    }

    function lyhRenderDonut(list) {
        var ring = document.querySelector(".lin_yihan-donut-ring-js");
        var legend = document.querySelector(".lin_yihan-donut-legend-js");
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

    /* ---------------- 过滤与分页 ---------------- */
    function lyhFiltered(kind) {
        var view = lyhView[kind];
        var keyword = view.kw.trim().toLowerCase();
        var list = lyhData[kind];
        if (keyword) {
            list = list.filter(function (item) {
                if (kind === "goods") {
                    return (item.title + item.brand).toLowerCase().indexOf(keyword) > -1;
                }
                if (kind === "order") {
                    return (item.id + item.status).toLowerCase().indexOf(keyword) > -1;
                }
                return (item.nickname + item.phone + item.level).toLowerCase().indexOf(keyword) > -1;
            });
        }
        if (kind === "goods" && view.cate !== "all") {
            list = list.filter(function (item) {
                return item.categoryId === view.cate;
            });
        }
        return list;
    }

    function lyhPageList(kind) {
        var view = lyhView[kind];
        var list = lyhFiltered(kind);
        var start = (view.page - 1) * view.size;
        return { all: list, page: list.slice(start, start + view.size) };
    }

    function lyhRenderPager(kind, total) {
        var view = lyhView[kind];
        var box = document.querySelector('[data-lin_yihan-pager="' + kind + '"]');
        var pages = Math.max(1, Math.ceil(total / view.size));
        if (view.page > pages) {
            view.page = pages;
        }
        var html = '<span class="lin_yihan-pager-total">共 ' + total + " 条 / " + pages + " 页</span>";
        html += '<button type="button" class="lin_yihan-pager-btn' + (view.page === 1 ? " lin_yihan-pager-disabled" : "")
            + '" data-lin_yihan-page="' + (view.page - 1) + '" data-lin_yihan-kind="' + kind + '">上一页</button>';
        var i;
        for (i = 1; i <= pages; i++) {
            html += '<button type="button" class="lin_yihan-pager-btn' + (i === view.page ? " lin_yihan-pager-on" : "")
                + '" data-lin_yihan-page="' + i + '" data-lin_yihan-kind="' + kind + '">' + i + "</button>";
        }
        html += '<button type="button" class="lin_yihan-pager-btn' + (view.page === pages ? " lin_yihan-pager-disabled" : "")
            + '" data-lin_yihan-page="' + (view.page + 1) + '" data-lin_yihan-kind="' + kind + '">下一页</button>';
        box.innerHTML = html;
    }

    function lyhEmptyRow(tbody, cols, text) {
        tbody.innerHTML = '<tr><td colspan="' + cols + '" class="lin_yihan-text-center">' + text + "</td></tr>";
    }

    /* ---------------- 三张表格渲染 ---------------- */
    function lyhRenderGoods() {
        var view = lyhView.goods;
        var result = lyhPageList("goods");
        var tbody = document.querySelector(lyhBodies.goods);
        if (!result.page.length) {
            lyhEmptyRow(tbody, 8, "没有符合条件的商品");
        } else {
            tbody.innerHTML = result.page.map(function (item) {
                var on = item.on !== false;
                return ''
                    + "<tr>"
                    + '  <td><div class="lin_yihan-table-goods">'
                    + '    <img src="' + LYH.escape(item.image) + '" alt="商品图">'
                    + '    <span><b>' + LYH.escape(item.id) + "</b><br>"
                    + '      <span class="lin_yihan-ellipsis" style="display:block;max-width:260px">'
                    + LYH.escape(item.title) + "</span></span>"
                    + "  </div></td>"
                    + "  <td>" + LYH.escape(item.brand) + "</td>"
                    + "  <td>" + LYH.escape(item.categoryName) + "</td>"
                    + '  <td class="lin_yihan-price">¥' + LYH.money(item.price) + "</td>"
                    + "  <td>" + LYH.escape(item.discount) + "</td>"
                    + "  <td>" + LYH.money(item.stock) + "</td>"
                    + '  <td><span class="lin_yihan-badge ' + (on ? "lin_yihan-badge-on" : "lin_yihan-badge-off") + '">'
                    + (on ? "上架中" : "已下架") + "</span></td>"
                    + '  <td><div class="lin_yihan-admin-op">'
                    + '    <span data-lin_yihan-edit="' + LYH.escape(item.id) + '" data-lin_yihan-kind="goods">编辑</span>'
                    + '    <span data-lin_yihan-toggle="' + LYH.escape(item.id) + '">' + (on ? "下架" : "上架") + "</span>"
                    + '    <span class="lin_yihan-admin-op-del" data-lin_yihan-remove="' + LYH.escape(item.id)
                    + '" data-lin_yihan-kind="goods">删除</span>'
                    + "  </div></td>"
                    + "</tr>";
            }).join("");
        }
        lyhRenderPager("goods", result.all.length);
    }

    function lyhRenderOrders() {
        var result = lyhPageList("order");
        var tbody = document.querySelector(lyhBodies.order);
        if (!result.page.length) {
            lyhEmptyRow(tbody, 6, "没有符合条件的订单");
        } else {
            tbody.innerHTML = result.page.map(function (item) {
                return ""
                    + "<tr><td>" + LYH.escape(item.id) + "</td>"
                    + "<td>" + LYH.escape(item.time) + "</td>"
                    + "<td>" + LYH.money(item.count) + "</td>"
                    + '<td class="lin_yihan-price">¥' + LYH.money(item.total) + "</td>"
                    + "<td>" + LYH.escape(item.status) + "</td>"
                    + '<td><div class="lin_yihan-admin-op">'
                    + '  <span data-lin_yihan-edit="' + LYH.escape(item.id) + '" data-lin_yihan-kind="order">编辑</span>'
                    + '  <span class="lin_yihan-admin-op-del" data-lin_yihan-remove="' + LYH.escape(item.id)
                    + '" data-lin_yihan-kind="order">删除</span>'
                    + "</div></td></tr>";
            }).join("");
        }
        lyhRenderPager("order", result.all.length);
    }

    function lyhRenderMembers() {
        var result = lyhPageList("member");
        var tbody = document.querySelector(lyhBodies.member);
        if (!result.page.length) {
            lyhEmptyRow(tbody, 9, "没有符合条件的会员");
        } else {
            tbody.innerHTML = result.page.map(function (item) {
                return ""
                    + "<tr><td>" + LYH.escape(item.id) + "</td>"
                    + "<td>" + LYH.escape(item.nickname) + "</td>"
                    + "<td>" + LYH.escape(item.phone) + "</td>"
                    + "<td>" + LYH.escape(item.level) + "</td>"
                    + "<td>" + LYH.money(item.points) + "</td>"
                    + "<td>" + item.orders + "</td>"
                    + '<td class="lin_yihan-price">¥' + LYH.money(item.amount) + "</td>"
                    + '<td><span class="lin_yihan-badge ' + (item.status === "正常" ? "lin_yihan-badge-on" : "lin_yihan-badge-warn")
                    + '">' + LYH.escape(item.status) + "</span></td>"
                    + '<td><div class="lin_yihan-admin-op">'
                    + '  <span data-lin_yihan-edit="' + LYH.escape(item.id) + '" data-lin_yihan-kind="member">编辑</span>'
                    + '  <span class="lin_yihan-admin-op-del" data-lin_yihan-remove="' + LYH.escape(item.id)
                    + '" data-lin_yihan-kind="member">删除</span>'
                    + "</div></td></tr>";
            }).join("");
        }
        lyhRenderPager("member", result.all.length);
    }

    function lyhRenderAll() {
        lyhRenderGoods();
        lyhRenderOrders();
        lyhRenderMembers();
    }

    function lyhRenderCateSelect() {
        var box = document.querySelector(".lin_yihan-admin-cate-js");
        box.innerHTML = '<option value="all">全部分类</option>' + lyhCates.map(function (item) {
            return '<option value="' + LYH.escape(item.id) + '">' + LYH.escape(item.name) + "</option>";
        }).join("");
    }

    /* ---------------- 表单字段配置 ---------------- */
    function lyhFormFields(kind, record) {
        if (kind === "goods") {
            return [
                { key: "title", label: "商品名称", type: "text", required: true },
                { key: "brand", label: "品牌", type: "text" },
                {
                    key: "categoryId",
                    label: "商品分类",
                    type: "select",
                    options: lyhCates.map(function (cate) {
                        return { value: cate.id, text: cate.name };
                    })
                },
                { key: "price", label: "特卖价", type: "number", required: true },
                { key: "originPrice", label: "原价", type: "number", required: true },
                { key: "stock", label: "库存", type: "number", required: true }
            ];
        }
        if (kind === "order") {
            return [
                { key: "id", label: "订单号", type: "text", required: true, lockOnEdit: true },
                { key: "time", label: "下单时间", type: "text", required: true },
                { key: "count", label: "商品件数", type: "number", required: true },
                { key: "total", label: "订单金额", type: "number", required: true },
                {
                    key: "status",
                    label: "订单状态",
                    type: "select",
                    options: ["待付款", "待发货", "待收货", "已完成", "已取消"].map(function (text) {
                        return { value: text, text: text };
                    })
                }
            ];
        }
        var levels = ["普通会员", "白银会员", "黄金会员", "钻石会员"].map(function (text) {
            return { value: text, text: text };
        });
        var statuses = ["正常", "禁用"].map(function (text) {
            return { value: text, text: text };
        });
        return [
            { key: "nickname", label: "昵称", type: "text", required: true },
            { key: "phone", label: "手机号", type: "text", required: true },
            { key: "level", label: "会员等级", type: "select", options: levels },
            { key: "points", label: "积分", type: "number", required: true },
            { key: "orders", label: "累计订单", type: "number", required: true },
            { key: "amount", label: "累计消费", type: "number", required: true },
            { key: "status", label: "账号状态", type: "select", options: statuses }
        ];
    }

    function lyhDefaultRecord(kind) {
        if (kind === "goods") {
            return {
                id: "VIP" + String(Date.now()).slice(-6),
                title: "",
                brand: "",
                categoryId: lyhCates.length ? lyhCates[0].id : "",
                price: 99,
                originPrice: 299,
                stock: 100,
                image: "images/goods/g-01.svg",
                on: true
            };
        }
        if (kind === "order") {
            return {
                id: "SO" + String(Date.now()).slice(-8),
                time: lyhToday(),
                count: 1,
                total: 199,
                status: "待发货"
            };
        }
        return {
            id: "M" + String(Date.now()).slice(-6),
            nickname: "",
            phone: "",
            level: "普通会员",
            points: 0,
            orders: 0,
            amount: 0,
            status: "正常"
        };
    }

    /* ---------------- 新增 / 编辑弹窗 ---------------- */
    function lyhOpenForm(kind, record) {
        var isEdit = !!record;
        var item = record || lyhDefaultRecord(kind);
        var fields = lyhFormFields(kind, item);
        var nameMap = { goods: "商品", order: "订单", member: "会员" };
        var mask = document.createElement("div");
        mask.className = "lin_yihan-modal-mask";

        var bodyHtml = fields.map(function (field) {
            var value = item[field.key] === undefined ? "" : item[field.key];
            var ctrl = "";
            if (field.type === "select") {
                ctrl = '<select class="lin_yihan-select" data-lin_yihan-modal="' + field.key + '">'
                    + field.options.map(function (opt) {
                        var selected = String(opt.value) === String(value) ? " selected" : "";
                        return '<option value="' + LYH.escape(opt.value) + '"' + selected + ">"
                            + LYH.escape(opt.text) + "</option>";
                    }).join("")
                    + "</select>";
            } else {
                ctrl = '<input type="' + field.type + '" class="lin_yihan-input" data-lin_yihan-modal="'
                    + field.key + '" value="' + LYH.escape(value) + '"'
                    + (isEdit && field.lockOnEdit ? " readonly" : "") + ">";
            }
            return '<div class="lin_yihan-form-item"><div class="lin_yihan-form-label">'
                + (field.required ? "<em>*</em>" : "") + LYH.escape(field.label) + "</div>"
                + '<div class="lin_yihan-form-ctrl">' + ctrl + "</div></div>";
        }).join("");

        mask.innerHTML = ''
            + '<div class="lin_yihan-modal">'
            + '  <div class="lin_yihan-modal-head"><span>' + (isEdit ? "编辑" : "新增") + nameMap[kind] + "</span>"
            + '    <button type="button" class="lin_yihan-modal-close" data-lin_yihan-close>&times;</button></div>'
            + '  <div class="lin_yihan-modal-body">' + bodyHtml + "</div>"
            + '  <div class="lin_yihan-modal-foot">'
            + '    <button type="button" class="lin_yihan-btn lin_yihan-btn-gray" data-lin_yihan-close>取消</button>'
            + '    <button type="button" class="lin_yihan-btn lin_yihan-btn-primary" data-lin_yihan-ok>保存</button>'
            + "  </div>"
            + "</div>";
        document.body.appendChild(mask);

        mask.addEventListener("click", function (event) {
            if (event.target.closest("[data-lin_yihan-close]") || event.target === mask) {
                mask.parentNode.removeChild(mask);
                return;
            }
            if (!event.target.closest("[data-lin_yihan-ok]")) {
                return;
            }
            var data = {};
            Array.prototype.forEach.call(mask.querySelectorAll("[data-lin_yihan-modal]"), function (ctrl) {
                data[ctrl.getAttribute("data-lin_yihan-modal")] = ctrl.value;
            });
            if (!lyhValidate(kind, data)) {
                return;
            }
            lyhGuard(function () {
                var saved = lyhBuildRecord(kind, item, data);
                if (isEdit) {
                    lyhData[kind] = lyhData[kind].map(function (node) {
                        return node.id === item.id ? saved : node;
                    });
                } else {
                    lyhData[kind].unshift(saved);
                    lyhView[kind].page = 1;
                }
                lyhSave(kind);
                mask.parentNode.removeChild(mask);
                lyhRenderAll();
                LYH.toast(isEdit ? nameMap[kind] + "已更新" : nameMap[kind] + "已新增");
            });
        });
    }

    function lyhValidate(kind, data) {
        var fields = lyhFormFields(kind, data);
        var i;
        for (i = 0; i < fields.length; i++) {
            var field = fields[i];
            if (field.required && !String(data[field.key] || "").trim()) {
                LYH.toast("请填写" + field.label, "error");
                return false;
            }
            if (field.type === "number" && Number(data[field.key]) < 0) {
                LYH.toast(field.label + "不能为负数", "error");
                return false;
            }
        }
        if (kind === "goods") {
            if (Number(data.price) <= 0 || Number(data.price) >= Number(data.originPrice)) {
                LYH.toast("特卖价需大于 0 且低于原价", "error");
                return false;
            }
        }
        if (kind === "order" && Number(data.count) < 1) {
            LYH.toast("商品件数至少为 1", "error");
            return false;
        }
        if (kind === "member" && !/^1\d{10}$/.test(String(data.phone))) {
            LYH.toast("请填写 11 位手机号", "error");
            return false;
        }
        return true;
    }

    function lyhBuildRecord(kind, old, data) {
        if (kind === "goods") {
            var cate = lyhCates.filter(function (node) {
                return node.id === data.categoryId;
            })[0];
            return {
                id: old.id,
                title: data.title,
                brand: data.brand || "自营品牌",
                categoryId: data.categoryId,
                categoryName: cate ? cate.name : "其他",
                price: Number(data.price),
                originPrice: Number(data.originPrice),
                discount: (Number(data.price) / Number(data.originPrice) * 10).toFixed(1).replace(/\.0$/, "") + "折",
                stock: Number(data.stock) || 0,
                sales: old.sales || 0,
                rating: old.rating || 5,
                tags: old.tags || ["新上架"],
                image: old.image || "images/goods/g-01.svg",
                on: old.on !== false
            };
        }
        if (kind === "order") {
            return {
                id: data.id || old.id,
                time: data.time,
                count: Number(data.count),
                total: Number(data.total),
                status: data.status,
                goods: old.goods || []
            };
        }
        return {
            id: old.id,
            nickname: data.nickname,
            phone: data.phone,
            level: data.level,
            points: Number(data.points),
            orders: Number(data.orders),
            amount: Number(data.amount),
            status: data.status
        };
    }

    /* ---------------- 删除确认 ---------------- */
    function lyhConfirmDelete(kind, record) {
        var nameMap = { goods: "商品", order: "订单", member: "会员" };
        var label = record.title || record.nickname || record.id;
        var mask = document.createElement("div");
        mask.className = "lin_yihan-modal-mask";
        mask.innerHTML = ''
            + '<div class="lin_yihan-modal">'
            + '  <div class="lin_yihan-modal-head"><span>删除确认</span>'
            + '    <button type="button" class="lin_yihan-modal-close" data-lin_yihan-close>&times;</button></div>'
            + '  <div class="lin_yihan-modal-body"><p>确定要删除' + nameMap[kind] + "「"
            + LYH.escape(label) + "」吗？删除后不可恢复。</p></div>"
            + '  <div class="lin_yihan-modal-foot">'
            + '    <button type="button" class="lin_yihan-btn lin_yihan-btn-gray" data-lin_yihan-close>取消</button>'
            + '    <button type="button" class="lin_yihan-btn lin_yihan-btn-primary" data-lin_yihan-ok>确认删除</button>'
            + "  </div>"
            + "</div>";
        document.body.appendChild(mask);
        mask.addEventListener("click", function (event) {
            if (event.target.closest("[data-lin_yihan-close]") || event.target === mask) {
                mask.parentNode.removeChild(mask);
                return;
            }
            if (event.target.closest("[data-lin_yihan-ok]")) {
                lyhGuard(function () {
                    lyhData[kind] = lyhData[kind].filter(function (node) {
                        return node.id !== record.id;
                    });
                    lyhSave(kind);
                    mask.parentNode.removeChild(mask);
                    lyhRenderAll();
                    LYH.toast(nameMap[kind] + "已删除");
                });
            }
        });
    }

    /* ---------------- 搜索 / 分页 / 增删改事件 ---------------- */
    function lyhInitToolbar() {
        ["goods", "order", "member"].forEach(function (kind) {
            var input = document.querySelector('[data-lin_yihan-search="' + kind + '"]');
            var btn = document.querySelector('[data-lin_yihan-search-btn="' + kind + '"]');
            var add = document.querySelector('[data-lin_yihan-add="' + kind + '"]');
            if (input) {
                input.addEventListener("keydown", function (event) {
                    if (event.key === "Enter") {
                        lyhView[kind].kw = input.value;
                        lyhView[kind].page = 1;
                        lyhRenderAll();
                    }
                });
            }
            if (btn) {
                btn.addEventListener("click", function () {
                    lyhView[kind].kw = input ? input.value : "";
                    lyhView[kind].page = 1;
                    lyhRenderAll();
                });
            }
            if (add) {
                add.addEventListener("click", function () {
                    lyhOpenForm(kind, null);
                });
            }
        });

        document.querySelector(".lin_yihan-admin-cate-js").addEventListener("change", function (event) {
            lyhView.goods.cate = event.target.value;
            lyhView.goods.page = 1;
            lyhRenderGoods();
        });

        document.querySelector(".lin_yihan-admin-content").addEventListener("click", function (event) {
            var node;
            if ((node = event.target.closest("[data-lin_yihan-page]"))) {
                var kind = node.getAttribute("data-lin_yihan-kind");
                if (!kind || node.classList.contains("lin_yihan-pager-disabled")) {
                    return;
                }
                lyhView[kind].page = Number(node.getAttribute("data-lin_yihan-page"));
                lyhRenderAll();
                return;
            }
            if ((node = event.target.closest("[data-lin_yihan-edit]"))) {
                var editKind = node.getAttribute("data-lin_yihan-kind");
                var editId = node.getAttribute("data-lin_yihan-edit");
                lyhOpenForm(editKind, lyhData[editKind].filter(function (item) {
                    return item.id === editId;
                })[0]);
                return;
            }
            if ((node = event.target.closest("[data-lin_yihan-toggle]"))) {
                var tid = node.getAttribute("data-lin_yihan-toggle");
                lyhData.goods.forEach(function (item) {
                    if (item.id === tid) {
                        item.on = item.on === false;
                    }
                });
                lyhSave("goods");
                lyhRenderGoods();
                LYH.toast("商品状态已更新");
                return;
            }
            if ((node = event.target.closest("[data-lin_yihan-remove]"))) {
                var delKind = node.getAttribute("data-lin_yihan-kind");
                var delId = node.getAttribute("data-lin_yihan-remove");
                lyhConfirmDelete(delKind, lyhData[delKind].filter(function (item) {
                    return item.id === delId;
                })[0]);
            }
        });
    }

    function lyhInitLogout() {
        var btn = document.querySelector(".lin_yihan-admin-logout-js");
        if (!btn) {
            return;
        }
        btn.addEventListener("click", function () {
            LYH.auth.clear();
            window.location.replace("login.html");
        });
    }

    /* ---------------- 初始化 ---------------- */
    lyhInitMenu();
    lyhInitToolbar();
    lyhInitLogout();

    Promise.all([
        LYH.fetchJson("admin-stats.json"),
        LYH.fetchJson("goods.json"),
        LYH.fetchJson("categories.json"),
        LYH.fetchJson("orders.json"),
        LYH.fetchJson("members.json")
    ]).then(function (res) {
        var stats = res[0].data;
        var goodsAll = res[1].data.list;
        lyhCates = res[2].data;

        var seedGoods = stats.table.concat(goodsAll.slice(12, 30));
        var goodsSeen = {};
        seedGoods = seedGoods.filter(function (item) {
            if (goodsSeen[item.id]) {
                return false;
            }
            goodsSeen[item.id] = true;
            return true;
        });
        seedGoods.forEach(function (item, index) {
            item.on = index % 7 !== 3;
        });

        lyhData.goods = lyhReadLocal(lyhStoreKeys.goods, seedGoods);
        lyhData.order = lyhReadLocal(lyhStoreKeys.order, res[3].data.map(function (item) {
            return {
                id: item.id,
                time: item.time,
                count: item.goods.reduce(function (sum, goods) {
                    return sum + goods.num;
                }, 0),
                total: item.total,
                status: item.status,
                goods: item.goods
            };
        }));
        lyhData.member = lyhReadLocal(lyhStoreKeys.member, res[4].data);

        lyhRenderKpi(stats.kpi);
        lyhRenderBar(stats.weekSales);
        lyhRenderDonut(stats.categoryShare);
        lyhRenderCateSelect();
        lyhRenderAll();
    }).catch(function () {
        LYH.toast("后台数据加载失败，请稍后重试", "error");
    });
})();
