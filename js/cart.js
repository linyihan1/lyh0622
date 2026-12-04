/* ==========================================================================
   唯品会特卖商城 · 购物车脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   JavaScript 效果：全选/单选联动、数量加减、删除与清空、金额实时计算、
                  结算弹窗（选择支付方式）、猜你喜欢接口渲染
   ========================================================================== */
(function () {
    "use strict";

    var lyhCheckIcon = '<svg class="lin_yihan-icon" aria-hidden="true"><use href="#lin_yihan-i-s-check"></use></svg>';

    function lyhRow(item) {
        return ''
            + '<div class="lin_yihan-cart-row" data-lin_yihan-key="' + LYH.escape(item.key) + '">'
            + '  <div class="lin_yihan-cart-col-check">'
            + '    <button type="button" class="lin_yihan-checkbox' + (item.checked ? " lin_yihan-checkbox-on" : "")
            + '" data-lin_yihan-check="' + LYH.escape(item.key) + '">' + lyhCheckIcon + "</button>"
            + "  </div>"
            + '  <div class="lin_yihan-cart-col-goods">'
            + '    <div class="lin_yihan-cart-goods">'
            + '      <a href="detail.html?id=' + LYH.escape(item.id) + '"><img src="' + LYH.escape(item.image) + '" alt="商品图"></a>'
            + '      <div class="lin_yihan-cart-goods-info">'
            + '        <h4><a href="detail.html?id=' + LYH.escape(item.id) + '">' + LYH.escape(item.title) + "</a></h4>"
            + '        <p class="lin_yihan-cart-goods-spec">品牌：' + LYH.escape(item.brand)
            + " &nbsp;|&nbsp; 规格：" + LYH.escape(item.spec) + "</p>"
            + '        <p class="lin_yihan-cart-goods-spec">支持七天无理由退换 · 正品保障</p>'
            + "      </div>"
            + "    </div>"
            + "  </div>"
            + '  <div class="lin_yihan-cart-col-price">¥' + LYH.money(item.price) + "</div>"
            + '  <div class="lin_yihan-cart-col-num">'
            + '    <div class="lin_yihan-stepper">'
            + '      <button type="button" class="lin_yihan-stepper-btn" data-lin_yihan-minus="' + LYH.escape(item.key) + '">-</button>'
            + '      <input type="text" class="lin_yihan-stepper-num" value="' + item.num + '" data-lin_yihan-num="' + LYH.escape(item.key) + '">'
            + '      <button type="button" class="lin_yihan-stepper-btn" data-lin_yihan-plus="' + LYH.escape(item.key) + '">+</button>'
            + "    </div>"
            + "  </div>"
            + '  <div class="lin_yihan-cart-col-sum lin_yihan-price"><span class="lin_yihan-price-now"><span class="lin_yihan-price-symbol">¥</span>'
            + LYH.money(item.price * item.num) + "</span></div>"
            + '  <div class="lin_yihan-cart-col-op"><span class="lin_yihan-admin-op-del" data-lin_yihan-del="'
            + LYH.escape(item.key) + '" style="color:#e33;cursor:pointer">删除</span></div>'
            + "</div>";
    }

    function lyhRender() {
        var list = LYH.cart.list();
        var box = document.querySelector(".lin_yihan-cart-list-js");

        if (!list.length) {
            box.innerHTML = ''
                + '<div class="lin_yihan-m-empty">'
                + '  <img src="images/empty-cart.svg" alt="购物车空空如也">'
                + "  <p>购物车空空如也，快去挑选中意好货吧~</p>"
                + '  <div class="lin_yihan-m-empty-btns">'
                + '    <a class="lin_yihan-m-empty-btn lin_yihan-m-empty-btn-main" href="list.html">马上抢购</a>'
                + '    <a class="lin_yihan-m-empty-btn" href="member.html">查看收藏好货</a>'
                + "  </div>"
                + "</div>";
        } else {
            box.innerHTML = list.map(lyhRow).join("");
        }
        document.querySelector(".lin_yihan-cart-page").classList.toggle("lin_yihan-cart-is-empty", !list.length);

        var total = LYH.cart.total();
        var count = LYH.cart.checkedCount();
        var cut = list.reduce(function (sum, item) {
            return sum + (item.checked ? (item.originPrice - item.price) * item.num : 0);
        }, 0);

        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-cart-total-js"), function (node) {
            node.textContent = LYH.money(total);
        });
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-cart-count-js"), function (node) {
            node.textContent = count;
        });
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-cart-cut-js"), function (node) {
            node.textContent = "¥" + LYH.money(cut);
        });

        var allOn = list.length > 0 && list.every(function (item) { return item.checked; });
        Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-cart-all-js"), function (node) {
            node.classList.toggle("lin_yihan-checkbox-on", allOn);
            node.innerHTML = lyhCheckIcon;
        });
        LYH.refreshBadge();
    }

    function lyhToggleOne(key) {
        var list = LYH.cart.list();
        list.forEach(function (item) {
            if (item.key === key) {
                item.checked = !item.checked;
            }
        });
        LYH.cart.save(list);
        lyhRender();
    }

    function lyhBind() {
        var page = document.querySelector(".lin_yihan-cart-page");
        page.addEventListener("click", function (event) {
            var target = event.target;
            var node;

            if ((node = target.closest("[data-lin_yihan-check]"))) {
                lyhToggleOne(node.getAttribute("data-lin_yihan-check"));
                return;
            }
            if ((node = target.closest("[data-lin_yihan-minus]"))) {
                var key = node.getAttribute("data-lin_yihan-minus");
                var current = LYH.cart.list().filter(function (item) { return item.key === key; })[0];
                if (current && current.num <= 1) {
                    LYH.toast("数量不能再少了，如需移除请点击删除", "error");
                    return;
                }
                LYH.cart.update(key, current.num - 1);
                lyhRender();
                return;
            }
            if ((node = target.closest("[data-lin_yihan-plus]"))) {
                key = node.getAttribute("data-lin_yihan-plus");
                current = LYH.cart.list().filter(function (item) { return item.key === key; })[0];
                if (current && current.num >= 10) {
                    LYH.toast("单次最多购买 10 件", "error");
                    return;
                }
                LYH.cart.update(key, current.num + 1);
                lyhRender();
                return;
            }
            if ((node = target.closest("[data-lin_yihan-del]"))) {
                LYH.cart.remove(node.getAttribute("data-lin_yihan-del"));
                LYH.toast("已从购物车移除");
                lyhRender();
                return;
            }
            if ((node = target.closest(".lin_yihan-cart-all-js"))) {
                var list = LYH.cart.list();
                var allOn = list.length > 0 && list.every(function (item) { return item.checked; });
                list.forEach(function (item) {
                    item.checked = !allOn;
                });
                LYH.cart.save(list);
                lyhRender();
                return;
            }
            if (target.closest(".lin_yihan-cart-clear-js")) {
                lyhInitModal("确认清空购物车？", "清空后需要重新添加商品。", "确认清空", function () {
                    LYH.cart.clear();
                    lyhRender();
                    LYH.toast("购物车已清空");
                });
                return;
            }
            if (target.closest(".lin_yihan-cart-pay-js")) {
                var count = LYH.cart.checkedCount();
                if (!count) {
                    LYH.toast("请先勾选要结算的商品", "error");
                    return;
                }
                lyhInitModal("选择支付方式", "本次结算共 " + count + " 件商品，应付 ¥" + LYH.money(LYH.cart.total()) + "。", "确认支付", function () {
                    LYH.cart.clear();
                    lyhRender();
                    LYH.toast("支付成功，订单已生成");
                }, true);
            }
        });

        page.addEventListener("change", function (event) {
            var input = event.target.closest("[data-lin_yihan-num]");
            if (!input) {
                return;
            }
            LYH.cart.update(input.getAttribute("data-lin_yihan-num"), Number(input.value) || 1);
            lyhRender();
        });
    }

    /* ---------------- 通用弹窗（清空确认 / 选择支付方式） ---------------- */
    function lyhInitModal(title, text, okText, onOk, showPay) {
        var mask = document.createElement("div");
        mask.className = "lin_yihan-modal-mask";
        mask.innerHTML = ''
            + '<div class="lin_yihan-modal">'
            + '  <div class="lin_yihan-modal-head"><span>' + LYH.escape(title) + "</span>"
            + '    <button type="button" class="lin_yihan-modal-close" data-lin_yihan-close>&times;</button></div>'
            + '  <div class="lin_yihan-modal-body">'
            + "    <p>" + LYH.escape(text) + "</p>"
            + (showPay
                ? '    <div class="lin_yihan-pay-list lin_yihan-mt-20">'
                  + '      <img src="images/payment/alipay.svg" alt="支付宝">'
                  + '      <img src="images/payment/wechat.svg" alt="微信支付">'
                  + '      <img src="images/payment/unionpay.svg" alt="银联">'
                  + "    </div>"
                : "")
            + "  </div>"
            + '  <div class="lin_yihan-modal-foot">'
            + '    <button type="button" class="lin_yihan-btn lin_yihan-btn-gray" data-lin_yihan-close>取消</button>'
            + '    <button type="button" class="lin_yihan-btn lin_yihan-btn-primary" data-lin_yihan-ok>' + LYH.escape(okText) + "</button>"
            + "  </div>"
            + "</div>";
        document.body.appendChild(mask);

        mask.addEventListener("click", function (event) {
            if (event.target.closest("[data-lin_yihan-close]") || event.target === mask) {
                mask.parentNode.removeChild(mask);
                return;
            }
            if (event.target.closest("[data-lin_yihan-ok]")) {
                mask.parentNode.removeChild(mask);
                onOk();
            }
        });
    }

    /* ---------------- 初始化 ---------------- */
    lyhRender();
    lyhBind();

    LYH.skeleton(document.querySelector(".lin_yihan-cart-hot-js"), 5);
    LYH.fetchJson("goods-hot.json").then(function (res) {
        LYH.renderGoods(document.querySelector(".lin_yihan-cart-hot-js"), res.data.slice(0, 5));
    });

    LYH.initAddDelegate(function (id) {
        return LYH.fetchJson("goods.json").then(function (res) {
            return (res.data.list || []).filter(function (item) {
                return item.id === id;
            })[0];
        });
    });
})();
