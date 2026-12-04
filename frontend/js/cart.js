/* ==========================================================================
   唯品会特卖商城 · 购物车脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04　大模型：DeepSeek-V4.1-Flash
   JavaScript 效果：全选/单选联动、数量加减、删除与清空、金额实时计算、
                  结算弹窗（选择支付方式）、猜你喜欢接口渲染
   ========================================================================== */
(function () {
    "use strict";

    var lyhCheckIcon = '<svg class="lyh-icon" aria-hidden="true"><use href="#lyh-i-s-check"></use></svg>';

    function lyhRow(item) {
        return ''
            + '<div class="lyh-cart-row" data-lyh-key="' + LYH.escape(item.key) + '">'
            + '  <div class="lyh-cart-col-check">'
            + '    <button type="button" class="lyh-checkbox' + (item.checked ? " lyh-checkbox-on" : "")
            + '" data-lyh-check="' + LYH.escape(item.key) + '">' + lyhCheckIcon + "</button>"
            + "  </div>"
            + '  <div class="lyh-cart-col-goods">'
            + '    <div class="lyh-cart-goods">'
            + '      <a href="detail.html?id=' + LYH.escape(item.id) + '"><img src="' + LYH.escape(item.image) + '" alt="商品图"></a>'
            + '      <div class="lyh-cart-goods-info">'
            + '        <h4><a href="detail.html?id=' + LYH.escape(item.id) + '">' + LYH.escape(item.title) + "</a></h4>"
            + '        <p class="lyh-cart-goods-spec">品牌：' + LYH.escape(item.brand)
            + " &nbsp;|&nbsp; 规格：" + LYH.escape(item.spec) + "</p>"
            + '        <p class="lyh-cart-goods-spec">支持七天无理由退换 · 正品保障</p>'
            + "      </div>"
            + "    </div>"
            + "  </div>"
            + '  <div class="lyh-cart-col-price">¥' + LYH.money(item.price) + "</div>"
            + '  <div class="lyh-cart-col-num">'
            + '    <div class="lyh-stepper">'
            + '      <button type="button" class="lyh-stepper-btn" data-lyh-minus="' + LYH.escape(item.key) + '">-</button>'
            + '      <input type="text" class="lyh-stepper-num" value="' + item.num + '" data-lyh-num="' + LYH.escape(item.key) + '">'
            + '      <button type="button" class="lyh-stepper-btn" data-lyh-plus="' + LYH.escape(item.key) + '">+</button>'
            + "    </div>"
            + "  </div>"
            + '  <div class="lyh-cart-col-sum lyh-price"><span class="lyh-price-now"><span class="lyh-price-symbol">¥</span>'
            + LYH.money(item.price * item.num) + "</span></div>"
            + '  <div class="lyh-cart-col-op"><span class="lyh-admin-op-del" data-lyh-del="'
            + LYH.escape(item.key) + '" style="color:#e33;cursor:pointer">删除</span></div>'
            + "</div>";
    }

    function lyhRender() {
        var list = LYH.cart.list();
        var box = document.querySelector(".lyh-cart-list-js");

        if (!list.length) {
            box.innerHTML = ''
                + '<div class="lyh-m-empty">'
                + '  <img src="images/empty-cart.svg" alt="购物车空空如也">'
                + "  <p>购物车空空如也，快去挑选中意好货吧~</p>"
                + '  <div class="lyh-m-empty-btns">'
                + '    <a class="lyh-m-empty-btn lyh-m-empty-btn-main" href="list.html">马上抢购</a>'
                + '    <a class="lyh-m-empty-btn" href="member.html">查看收藏好货</a>'
                + "  </div>"
                + "</div>";
        } else {
            box.innerHTML = list.map(lyhRow).join("");
        }
        document.querySelector(".lyh-cart-page").classList.toggle("lyh-cart-is-empty", !list.length);

        var total = LYH.cart.total();
        var count = LYH.cart.checkedCount();
        var cut = list.reduce(function (sum, item) {
            return sum + (item.checked ? (item.originPrice - item.price) * item.num : 0);
        }, 0);

        Array.prototype.forEach.call(document.querySelectorAll(".lyh-cart-total-js"), function (node) {
            node.textContent = LYH.money(total);
        });
        Array.prototype.forEach.call(document.querySelectorAll(".lyh-cart-count-js"), function (node) {
            node.textContent = count;
        });
        Array.prototype.forEach.call(document.querySelectorAll(".lyh-cart-cut-js"), function (node) {
            node.textContent = "¥" + LYH.money(cut);
        });

        var allOn = list.length > 0 && list.every(function (item) { return item.checked; });
        Array.prototype.forEach.call(document.querySelectorAll(".lyh-cart-all-js"), function (node) {
            node.classList.toggle("lyh-checkbox-on", allOn);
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
        var page = document.querySelector(".lyh-cart-page");
        page.addEventListener("click", function (event) {
            var target = event.target;
            var node;

            if ((node = target.closest("[data-lyh-check]"))) {
                lyhToggleOne(node.getAttribute("data-lyh-check"));
                return;
            }
            if ((node = target.closest("[data-lyh-minus]"))) {
                var key = node.getAttribute("data-lyh-minus");
                var current = LYH.cart.list().filter(function (item) { return item.key === key; })[0];
                if (current && current.num <= 1) {
                    LYH.toast("数量不能再少了，如需移除请点击删除", "error");
                    return;
                }
                LYH.cart.update(key, current.num - 1);
                lyhRender();
                return;
            }
            if ((node = target.closest("[data-lyh-plus]"))) {
                key = node.getAttribute("data-lyh-plus");
                current = LYH.cart.list().filter(function (item) { return item.key === key; })[0];
                if (current && current.num >= 10) {
                    LYH.toast("单次最多购买 10 件", "error");
                    return;
                }
                LYH.cart.update(key, current.num + 1);
                lyhRender();
                return;
            }
            if ((node = target.closest("[data-lyh-del]"))) {
                LYH.cart.remove(node.getAttribute("data-lyh-del"));
                LYH.toast("已从购物车移除");
                lyhRender();
                return;
            }
            if ((node = target.closest(".lyh-cart-all-js"))) {
                var list = LYH.cart.list();
                var allOn = list.length > 0 && list.every(function (item) { return item.checked; });
                list.forEach(function (item) {
                    item.checked = !allOn;
                });
                LYH.cart.save(list);
                lyhRender();
                return;
            }
            if (target.closest(".lyh-cart-clear-js")) {
                lyhInitModal("确认清空购物车？", "清空后需要重新添加商品。", "确认清空", function () {
                    LYH.cart.clear();
                    lyhRender();
                    LYH.toast("购物车已清空");
                });
                return;
            }
            if (target.closest(".lyh-cart-pay-js")) {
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
            var input = event.target.closest("[data-lyh-num]");
            if (!input) {
                return;
            }
            LYH.cart.update(input.getAttribute("data-lyh-num"), Number(input.value) || 1);
            lyhRender();
        });
    }

    /* ---------------- 通用弹窗（清空确认 / 选择支付方式） ---------------- */
    function lyhInitModal(title, text, okText, onOk, showPay) {
        var mask = document.createElement("div");
        mask.className = "lyh-modal-mask";
        mask.innerHTML = ''
            + '<div class="lyh-modal">'
            + '  <div class="lyh-modal-head"><span>' + LYH.escape(title) + "</span>"
            + '    <button type="button" class="lyh-modal-close" data-lyh-close>&times;</button></div>'
            + '  <div class="lyh-modal-body">'
            + "    <p>" + LYH.escape(text) + "</p>"
            + (showPay
                ? '    <div class="lyh-pay-list lyh-mt-20">'
                  + '      <img src="images/payment/alipay.svg" alt="支付宝">'
                  + '      <img src="images/payment/wechat.svg" alt="微信支付">'
                  + '      <img src="images/payment/unionpay.svg" alt="银联">'
                  + "    </div>"
                : "")
            + "  </div>"
            + '  <div class="lyh-modal-foot">'
            + '    <button type="button" class="lyh-btn lyh-btn-gray" data-lyh-close>取消</button>'
            + '    <button type="button" class="lyh-btn lyh-btn-primary" data-lyh-ok>' + LYH.escape(okText) + "</button>"
            + "  </div>"
            + "</div>";
        document.body.appendChild(mask);

        mask.addEventListener("click", function (event) {
            if (event.target.closest("[data-lyh-close]") || event.target === mask) {
                mask.parentNode.removeChild(mask);
                return;
            }
            if (event.target.closest("[data-lyh-ok]")) {
                mask.parentNode.removeChild(mask);
                onOk();
            }
        });
    }

    /* ---------------- 初始化 ---------------- */
    lyhRender();
    lyhBind();

    LYH.skeleton(document.querySelector(".lyh-cart-hot-js"), 5);
    LYH.fetchJson("goods-hot.json").then(function (res) {
        LYH.renderGoods(document.querySelector(".lyh-cart-hot-js"), res.data.slice(0, 5));
    });

    LYH.initAddDelegate(function (id) {
        return LYH.fetchJson("goods.json").then(function (res) {
            return (res.data.list || []).filter(function (item) {
                return item.id === id;
            })[0];
        });
    });
})();
