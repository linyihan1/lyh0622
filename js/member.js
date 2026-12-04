/* ==========================================================================
   唯品会特卖商城 · 会员中心脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   JavaScript 效果：左侧菜单面板切换、订单状态筛选、资料表单读取与保存、
                  地址设为默认/删除、优惠券与收藏渲染、密码强度校验
   ========================================================================== */
(function () {
    "use strict";

    var lyhUser = null;
    var lyhOrders = [];
    var lyhOrderStatus = "全部";
    var lyhAllGoods = [];

    /* ---------------- 面板切换 ---------------- */
    function lyhInitMenu() {
        var menu = document.querySelector(".lin_yihan-aside-menu-js");
        menu.addEventListener("click", function (event) {
            var node = event.target.closest("[data-lin_yihan-panel]");
            if (!node) {
                return;
            }
            var name = node.getAttribute("data-lin_yihan-panel");
            Array.prototype.forEach.call(menu.children, function (item) {
                item.classList.toggle("lin_yihan-aside-menu-on", item === node);
            });
            Array.prototype.forEach.call(document.querySelectorAll("[data-lin_yihan-panel-box]"), function (box) {
                box.classList.toggle("lin_yihan-hidden", box.getAttribute("data-lin_yihan-panel-box") !== name);
            });
            window.scrollTo({ top: 200, behavior: "smooth" });
        });
    }

    /* ---------------- 我的订单 ---------------- */
    function lyhOrderTabs() {
        var box = document.querySelector(".lin_yihan-order-tabs-js");
        var list = ["全部", "待付款", "待发货", "待收货", "已完成"];
        box.innerHTML = list.map(function (name) {
            return '<button type="button" class="lin_yihan-tab' + (name === lyhOrderStatus ? " lin_yihan-tab-on" : "")
                + '" data-lin_yihan-status="' + LYH.escape(name) + '">' + LYH.escape(name) + "</button>";
        }).join("");
        box.addEventListener("click", function (event) {
            var tab = event.target.closest("[data-lin_yihan-status]");
            if (!tab) {
                return;
            }
            lyhOrderStatus = tab.getAttribute("data-lin_yihan-status");
            lyhOrderTabs();
            lyhRenderOrders();
        });
    }

    function lyhRenderOrders() {
        var box = document.querySelector(".lin_yihan-order-list-js");
        var list = lyhOrders.filter(function (item) {
            return lyhOrderStatus === "全部" || item.status === lyhOrderStatus;
        });

        if (!list.length) {
            LYH.empty(box, "images/empty-order.svg", "暂无" + lyhOrderStatus + "订单", "去逛逛", "list.html");
            return;
        }

        box.innerHTML = list.map(function (order) {
            var goods = order.goods.map(function (item) {
                return ''
                    + '<div class="lin_yihan-order-body">'
                    + '  <img src="' + LYH.escape(item.image) + '" alt="商品图">'
                    + '  <div class="lin_yihan-order-body-info">'
                    + "    <h4>" + LYH.escape(item.title) + "</h4>"
                    + "    <p>数量：" + item.num + " &nbsp;|&nbsp; 单价：¥" + LYH.money(item.price) + "</p>"
                    + "  </div>"
                    + '  <div class="lin_yihan-price"><span class="lin_yihan-price-now"><span class="lin_yihan-price-symbol">¥</span>'
                    + LYH.money(item.price * item.num) + "</span></div>"
                    + "</div>";
            }).join("");

            return ''
                + '<div class="lin_yihan-order-item">'
                + '  <div class="lin_yihan-order-head">'
                + "    <span>订单号：" + LYH.escape(order.id) + " &nbsp;|&nbsp; " + LYH.escape(order.time) + "</span>"
                + '    <span class="lin_yihan-badge '
                + (order.status === "已完成" ? "lin_yihan-badge-off" : "lin_yihan-badge-warn") + '">'
                + LYH.escape(order.status) + "</span>"
                + "  </div>"
                + goods
                + '  <div class="lin_yihan-order-head">'
                + "    <span>实付金额：<b class=\"lin_yihan-price\">¥" + LYH.money(order.total) + "</b></span>"
                + '    <span class="lin_yihan-admin-op">'
                + "      <span>查看详情</span>"
                + (order.status === "待收货" ? "<span>确认收货</span>" : "")
                + (order.status === "已完成" ? "<span>再次购买</span>" : "")
                + (order.status === "待付款" ? "<span>去支付</span>" : "")
                + "    </span>"
                + "  </div>"
                + "</div>";
        }).join("");
    }

    /* ---------------- 个人资料 ---------------- */
    var lyhProfileFields = [
        { key: "nickname", label: "昵称", type: "text" },
        { key: "studentNo", label: "学号", type: "text", readonly: true, tip: "学号为账号唯一标识，不可修改" },
        { key: "className", label: "班级", type: "text" },
        { key: "phone", label: "手机号", type: "text", tip: "用于接收订单通知短信" },
        { key: "email", label: "邮箱", type: "text" },
        { key: "gender", label: "性别", type: "select", options: ["女", "男", "保密"] },
        { key: "birthday", label: "生日", type: "date" },
        { key: "signature", label: "个性签名", type: "textarea" }
    ];

    function lyhRenderProfile() {
        var box = document.querySelector(".lin_yihan-profile-form-js");
        var html = lyhProfileFields.map(function (field) {
            var value = lyhUser[field.key] === undefined ? "" : lyhUser[field.key];
            var ctrl = "";
            if (field.type === "select") {
                ctrl = '<select class="lin_yihan-select" data-lin_yihan-field="' + field.key + '">'
                    + field.options.map(function (option) {
                        return '<option value="' + option + '"' + (option === value ? " selected" : "") + ">" + option + "</option>";
                    }).join("") + "</select>";
            } else if (field.type === "textarea") {
                ctrl = '<textarea class="lin_yihan-textarea" data-lin_yihan-field="' + field.key + '">' + LYH.escape(value) + "</textarea>";
            } else {
                ctrl = '<input type="' + field.type + '" class="lin_yihan-input" data-lin_yihan-field="' + field.key + '" value="'
                    + LYH.escape(value) + '"' + (field.readonly ? " readonly" : "") + ">";
            }
            return ''
                + '<div class="lin_yihan-form-item">'
                + '  <div class="lin_yihan-form-label">' + (field.readonly ? "" : "<em>*</em>") + field.label + "</div>"
                + '  <div class="lin_yihan-form-ctrl">' + ctrl
                + (field.tip ? '<p class="lin_yihan-form-tip">' + field.tip + "</p>" : "")
                + "  </div>"
                + "</div>";
        }).join("");

        html += ''
            + '<div class="lin_yihan-form-item">'
            + '  <div class="lin_yihan-form-label">消息通知</div>'
            + '  <div class="lin_yihan-form-ctrl">'
            + '    <p class="lin_yihan-form-tip">短信通知'
            + '      <button type="button" class="lin_yihan-switch' + (lyhUser.notify.sms ? " lin_yihan-switch-on" : "")
            + '" data-lin_yihan-notify="sms"></button></p>'
            + '    <p class="lin_yihan-form-tip">邮件通知'
            + '      <button type="button" class="lin_yihan-switch' + (lyhUser.notify.email ? " lin_yihan-switch-on" : "")
            + '" data-lin_yihan-notify="email"></button></p>'
            + '    <p class="lin_yihan-form-tip">APP 推送'
            + '      <button type="button" class="lin_yihan-switch' + (lyhUser.notify.app ? " lin_yihan-switch-on" : "")
            + '" data-lin_yihan-notify="app"></button></p>'
            + "  </div>"
            + "</div>"
            + '<div class="lin_yihan-form-item">'
            + '  <div class="lin_yihan-form-label"></div>'
            + '  <div class="lin_yihan-form-ctrl">'
            + '    <button type="button" class="lin_yihan-btn lin_yihan-btn-primary lin_yihan-profile-save-js">保存资料</button>'
            + '    <button type="button" class="lin_yihan-btn lin_yihan-btn-gray lin_yihan-profile-reset-js">恢复默认</button>'
            + "  </div>"
            + "</div>";
        box.innerHTML = html;
    }

    function lyhInitProfile() {
        var box = document.querySelector(".lin_yihan-profile-form-js");
        box.addEventListener("click", function (event) {
            var sw = event.target.closest("[data-lin_yihan-notify]");
            if (sw) {
                var key = sw.getAttribute("data-lin_yihan-notify");
                lyhUser.notify[key] = !lyhUser.notify[key];
                sw.classList.toggle("lin_yihan-switch-on", lyhUser.notify[key]);
                return;
            }
            if (event.target.closest(".lin_yihan-profile-save-js")) {
                var email = lyhUser.email;
                if (!/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(email)) {
                    LYH.toast("邮箱格式不正确，请检查后再保存", "error");
                    return;
                }
                LYH.user.set(lyhUser);
                lyhRenderAside();
                LYH.toast("资料已保存到本地");
                return;
            }
            if (event.target.closest(".lin_yihan-profile-reset-js")) {
                window.localStorage.removeItem("lyh_user_v1");
                LYH.toast("已恢复默认资料，刷新后生效");
            }
        });
        box.addEventListener("change", function (event) {
            var ctrl = event.target.closest("[data-lin_yihan-field]");
            if (ctrl) {
                lyhUser[ctrl.getAttribute("data-lin_yihan-field")] = ctrl.value;
            }
        });
        box.addEventListener("input", function (event) {
            var ctrl = event.target.closest("[data-lin_yihan-field]");
            if (ctrl) {
                lyhUser[ctrl.getAttribute("data-lin_yihan-field")] = ctrl.value;
            }
        });
    }

    function lyhRenderAside() {
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-aside-name-js"), function (node) {
            node.textContent = lyhUser.nickname;
        });
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-aside-level-js"), function (node) {
            node.textContent = lyhUser.level + " · 积分 " + LYH.money(lyhUser.points);
        });
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-aside-avatar-js"), function (node) {
            node.src = lyhUser.avatar;
        });
    }

    /* ---------------- 收货地址 ---------------- */
    function lyhRenderAddress() {
        var box = document.querySelector(".lin_yihan-address-list-js");
        box.innerHTML = lyhUser.addresses.map(function (item) {
            return ''
                + '<div class="lin_yihan-address' + (item.isDefault ? " lin_yihan-address-default" : "") + '">'
                + '  <div class="lin_yihan-address-head">'
                + "    <b>" + LYH.escape(item.name) + "</b>"
                + (item.isDefault ? '<span class="lin_yihan-badge lin_yihan-badge-on">默认</span>' : "")
                + "  </div>"
                + "  <p>" + LYH.escape(item.phone) + "</p>"
                + "  <p>" + LYH.escape(item.region) + "</p>"
                + "  <p>" + LYH.escape(item.detail) + "</p>"
                + '  <div class="lin_yihan-address-op">'
                + '    <span data-lin_yihan-setdefault="' + LYH.escape(item.id) + '">设为默认</span>'
                + '    <span data-lin_yihan-editaddress="' + LYH.escape(item.id) + '">编辑</span>'
                + '    <span data-lin_yihan-deladdress="' + LYH.escape(item.id) + '">删除</span>'
                + "  </div>"
                + "</div>";
        }).join("");
    }

    function lyhInitAddress() {
        var box = document.querySelector(".lin_yihan-address-list-js");
        box.addEventListener("click", function (event) {
            var node;
            if ((node = event.target.closest("[data-lin_yihan-setdefault]"))) {
                var id = node.getAttribute("data-lin_yihan-setdefault");
                lyhUser.addresses.forEach(function (item) {
                    item.isDefault = item.id === id;
                });
                lyhRenderAddress();
                LYH.toast("已设为默认收货地址");
                return;
            }
            if ((node = event.target.closest("[data-lin_yihan-deladdress]"))) {
                var delId = node.getAttribute("data-lin_yihan-deladdress");
                if (lyhUser.addresses.length <= 1) {
                    LYH.toast("至少需要保留一个收货地址", "error");
                    return;
                }
                lyhUser.addresses = lyhUser.addresses.filter(function (item) {
                    return item.id !== delId;
                });
                lyhRenderAddress();
                LYH.toast("地址已删除");
                return;
            }
            if ((node = event.target.closest("[data-lin_yihan-editaddress]"))) {
                LYH.toast("演示项目暂不支持在线编辑地址");
            }
        });

        var addBtn = document.querySelector(".lin_yihan-address-add-js");
        addBtn.addEventListener("click", function () {
            lyhUser.addresses.push({
                id: "a" + (lyhUser.addresses.length + 1) + Date.now().toString().slice(-3),
                name: lyhUser.nickname,
                phone: lyhUser.phone,
                isDefault: false,
                region: "辽宁省 大连市 甘井子区",
                detail: "软件园路 8 号 大连东软信息学院"
            });
            lyhRenderAddress();
            LYH.toast("已新增一条地址，可继续编辑");
        });
    }

    /* ---------------- 优惠券 ---------------- */
    function lyhRenderCoupon() {
        var box = document.querySelector(".lin_yihan-coupon-list-js");
        box.innerHTML = lyhUser.couponList.map(function (item) {
            return ''
                + '<div class="lin_yihan-address">'
                + '  <div class="lin_yihan-address-head">'
                + '    <b class="lin_yihan-price"><span class="lin_yihan-price-symbol">¥</span>' + item.amount + "</b>"
                + '    <span class="lin_yihan-badge lin_yihan-badge-warn">' + LYH.escape(item.scope) + "</span>"
                + "  </div>"
                + "  <p>满 " + item.limit + " 元可用</p>"
                + "  <p>有效期至 " + LYH.escape(item.expire) + "</p>"
                + '  <div class="lin_yihan-address-op"><a href="list.html">立即使用</a><span>使用说明</span></div>'
                + "</div>";
        }).join("");
    }

    /* ---------------- 我的收藏 ---------------- */
    function lyhRenderFav() {
        var box = document.querySelector(".lin_yihan-fav-list-js");
        var ids = LYH.fav.list();
        if (!ids.length) {
            LYH.empty(box, "images/empty-cart.svg", "还没有收藏任何商品，点击商品卡片上的爱心即可收藏", "去逛逛", "list.html");
            return;
        }
        var list = lyhAllGoods.filter(function (item) {
            return ids.indexOf(item.id) > -1;
        });
        if (!list.length) {
            LYH.empty(box, "images/empty-cart.svg", "收藏的商品暂不可用", "去逛逛", "list.html");
            return;
        }
        LYH.renderGoods(box, list);
    }

    /* ---------------- 手机版：猜你喜欢商品流 ---------------- */
    function lyhRenderWaterfall() {
        var box = document.querySelector(".lin_yihan-m-waterfall-js");
        if (!box) {
            return;
        }
        LYH.renderGoods(box, lyhAllGoods.slice(0, 8));
    }

    /* ---------------- 账号安全 ---------------- */
    function lyhInitSafe() {
        var box = document.querySelector(".lin_yihan-safe-form-js");
        box.innerHTML = ''
            + '<div class="lin_yihan-form-item"><div class="lin_yihan-form-label">原密码</div>'
            + '<div class="lin_yihan-form-ctrl"><input type="password" class="lin_yihan-input" data-lin_yihan-pwd="old"></div></div>'
            + '<div class="lin_yihan-form-item"><div class="lin_yihan-form-label"><em>*</em>新密码</div>'
            + '<div class="lin_yihan-form-ctrl"><input type="password" class="lin_yihan-input" data-lin_yihan-pwd="new">'
            + '<p class="lin_yihan-form-tip lin_yihan-safe-tip-js">至少 8 位，需同时包含字母与数字</p></div></div>'
            + '<div class="lin_yihan-form-item"><div class="lin_yihan-form-label"><em>*</em>确认密码</div>'
            + '<div class="lin_yihan-form-ctrl"><input type="password" class="lin_yihan-input" data-lin_yihan-pwd="confirm"></div></div>'
            + '<div class="lin_yihan-form-item"><div class="lin_yihan-form-label"></div>'
            + '<div class="lin_yihan-form-ctrl"><button type="button" class="lin_yihan-btn lin_yihan-btn-primary lin_yihan-safe-save-js">修改密码</button></div></div>';

        box.addEventListener("input", function (event) {
            var input = event.target.closest('[data-lin_yihan-pwd="new"]');
            if (!input) {
                return;
            }
            var tip = box.querySelector(".lin_yihan-safe-tip-js");
            var strong = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(input.value);
            tip.className = "lin_yihan-form-tip lin_yihan-safe-tip-js " + (strong ? "lin_yihan-form-tip-ok" : "lin_yihan-form-tip-error");
            tip.textContent = strong ? "密码强度符合要求" : "至少 8 位，需同时包含字母与数字";
        });

        box.addEventListener("click", function (event) {
            if (!event.target.closest(".lin_yihan-safe-save-js")) {
                return;
            }
            var oldPwd = box.querySelector('[data-lin_yihan-pwd="old"]').value;
            var newPwd = box.querySelector('[data-lin_yihan-pwd="new"]').value;
            var confirmPwd = box.querySelector('[data-lin_yihan-pwd="confirm"]').value;
            if (!oldPwd) {
                LYH.toast("请输入原密码", "error");
                return;
            }
            if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(newPwd)) {
                LYH.toast("新密码格式不符合要求", "error");
                return;
            }
            if (newPwd !== confirmPwd) {
                LYH.toast("两次输入的新密码不一致", "error");
                return;
            }
            LYH.toast("密码修改成功，请牢记新密码");
        });
    }

    /* ---------------- 初始化 ---------------- */
    lyhInitMenu();

    Promise.all([LYH.fetchJson("user.json"), LYH.fetchJson("orders.json"), LYH.fetchJson("goods.json")])
        .then(function (res) {
            lyhUser = LYH.user.get() || res[0].data;
            if (!lyhUser.notify) {
                lyhUser.notify = { sms: true, email: true, app: false };
            }
            lyhOrders = res[1].data;
            lyhAllGoods = res[2].data.list;

            lyhRenderAside();
            lyhOrderTabs();
            lyhRenderOrders();
            lyhRenderProfile();
            lyhInitProfile();
            lyhRenderAddress();
            lyhInitAddress();
            lyhRenderCoupon();
            lyhRenderFav();
            lyhRenderWaterfall();
            lyhInitSafe();

            LYH.initAddDelegate(function (id) {
                return Promise.resolve(lyhAllGoods.filter(function (item) {
                    return item.id === id;
                })[0]);
            });
        })
        .catch(function () {
            LYH.toast("会员数据加载失败，请稍后重试", "error");
        });

    /* 收藏按钮点击后同步刷新收藏面板 */
    document.addEventListener("click", function (event) {
        if (event.target.closest("[data-lin_yihan-fav]")) {
            window.setTimeout(lyhRenderFav, 30);
        }
    });
})();
