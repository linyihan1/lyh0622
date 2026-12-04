/* ==========================================================================
   唯品会特卖商城 · 商品详情页脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04　大模型：DeepSeek-V4.1-Flash
   JavaScript 效果：商品图集切换、颜色/规格选择、购买数量加减、
                  详情页签切换、加入购物车与立即购买、评价与推荐渲染
   ========================================================================== */
(function () {
    "use strict";

    var lyhGoods = null;
    var lyhState = {
        image: "",
        color: "",
        size: "",
        num: 1
    };

    function lyhSetText(selector, text) {
        Array.prototype.forEach.call(document.querySelectorAll(selector), function (node) {
            node.textContent = text;
        });
    }

    /* ---------------- 图集 ---------------- */
    function lyhInitGallery(goods) {
        var big = document.querySelector(".lyh-gallery-big-js");
        var thumbs = document.querySelector(".lyh-gallery-thumbs-js");
        var badge = document.querySelector(".lyh-gallery-badge-js");
        if (!big || !thumbs) {
            return;
        }
        var images = goods.thumbs && goods.thumbs.length ? goods.thumbs : [goods.image];
        lyhState.image = images[0];
        big.src = images[0];
        if (badge) {
            badge.textContent = goods.discount + " 特卖";
        }
        thumbs.innerHTML = images.map(function (src, index) {
            return '<button type="button" class="lyh-gallery-thumb'
                + (index === 0 ? " lyh-gallery-thumb-on" : "")
                + '" data-lyh-thumb="' + LYH.escape(src) + '">'
                + '<img src="' + LYH.escape(src) + '" alt="商品图 ' + (index + 1) + '"></button>';
        }).join("");

        thumbs.addEventListener("click", function (event) {
            var btn = event.target.closest("[data-lyh-thumb]");
            if (!btn) {
                return;
            }
            var src = btn.getAttribute("data-lyh-thumb");
            big.style.opacity = "0.35";
            window.setTimeout(function () {
                big.src = src;
                big.style.opacity = "1";
            }, 120);
            lyhState.image = src;
            Array.prototype.forEach.call(thumbs.children, function (node) {
                node.classList.toggle("lyh-gallery-thumb-on", node === btn);
            });
        });
    }

    /* ---------------- 规格选择 ---------------- */
    function lyhInitSpec(list, box, current, key) {
        if (!box) {
            return;
        }
        box.innerHTML = list.map(function (item, index) {
            var off = index > 3 && key === "size" ? " lyh-detail-spec-off" : "";
            return '<button type="button" class="lyh-detail-spec' + (index === 0 ? " lyh-detail-spec-on" : "")
                + off + '" data-lyh-spec="' + LYH.escape(item) + '">' + LYH.escape(item) + "</button>";
        }).join("");
    }

    function lyhInitSpecs(goods) {
        var colorBox = document.querySelector(".lyh-detail-colors-js");
        var sizeBox = document.querySelector(".lyh-detail-sizes-js");
        lyhState.color = goods.colors[0];
        lyhState.size = goods.sizes[0];
        lyhInitSpec(goods.colors, colorBox, lyhState.color, "color");
        lyhInitSpec(goods.sizes, sizeBox, lyhState.size, "size");

        Array.prototype.forEach.call([colorBox, sizeBox], function (box) {
            if (!box) {
                return;
            }
            box.addEventListener("click", function (event) {
                var btn = event.target.closest("[data-lyh-spec]");
                if (!btn) {
                    return;
                }
                if (btn.classList.contains("lyh-detail-spec-off")) {
                    LYH.toast("该规格暂时缺货，换个规格试试", "error");
                    return;
                }
                Array.prototype.forEach.call(box.children, function (node) {
                    node.classList.toggle("lyh-detail-spec-on", node === btn);
                });
                if (box === colorBox) {
                    lyhState.color = btn.getAttribute("data-lyh-spec");
                } else {
                    lyhState.size = btn.getAttribute("data-lyh-spec");
                }
            });
        });
    }

    /* ---------------- 数量加减 ---------------- */
    function lyhInitStepper() {
        var numInput = document.querySelector(".lyh-detail-num-js");
        var minus = document.querySelector(".lyh-detail-minus-js");
        var plus = document.querySelector(".lyh-detail-plus-js");
        if (!numInput) {
            return;
        }

        function lyhSync(value) {
            lyhState.num = Math.max(1, Math.min(10, value));
            numInput.value = lyhState.num;
        }

        minus.addEventListener("click", function () {
            lyhSync(lyhState.num - 1);
        });
        plus.addEventListener("click", function () {
            lyhSync(lyhState.num + 1);
        });
        numInput.addEventListener("change", function () {
            lyhSync(Number(numInput.value) || 1);
        });
        numInput.addEventListener("blur", function () {
            lyhSync(Number(numInput.value) || 1);
        });
    }

    /* ---------------- 详情页签 ---------------- */
    function lyhInitTabs() {
        var tabs = document.querySelector(".lyh-detail-tabs-js");
        if (!tabs) {
            return;
        }
        tabs.addEventListener("click", function (event) {
            var tab = event.target.closest("[data-lyh-tab]");
            if (!tab) {
                return;
            }
            var name = tab.getAttribute("data-lyh-tab");
            Array.prototype.forEach.call(tabs.children, function (node) {
                node.classList.toggle("lyh-tab-on", node === tab);
            });
            Array.prototype.forEach.call(document.querySelectorAll("[data-lyh-panel]"), function (panel) {
                panel.classList.toggle("lyh-detail-panel-on", panel.getAttribute("data-lyh-panel") === name);
            });
        });
    }

    /* ---------------- 详情内容 ---------------- */
    function lyhInitContent(goods) {
        var descBox = document.querySelector(".lyh-detail-desc-js");
        var paramBox = document.querySelector(".lyh-detail-param-js");
        var commentBox = document.querySelector(".lyh-comment-list-js");
        var images = goods.detailImages || [goods.image];
        var params = goods.params || {};

        if (descBox) {
            descBox.innerHTML = images.map(function (src) {
                return '<img src="' + LYH.escape(src) + '" alt="商品细节图">';
            }).join("")
                + "<p>" + LYH.escape(goods.desc) + "</p>"
                + "<p>本页面所有图片均为本地 SVG 矢量素材（保存在 images/goods 目录），未引用任何网络资源。</p>";
        }

        if (paramBox) {
            paramBox.innerHTML = Object.keys(params).map(function (key) {
                return "<dl><dt>" + LYH.escape(key) + "</dt><dd>" + LYH.escape(params[key]) + "</dd></dl>";
            }).join("")
                + '<dl><dt>可选颜色</dt><dd>' + LYH.escape(goods.colors.join(" / ")) + "</dd></dl>"
                + '<dl><dt>可选规格</dt><dd>' + LYH.escape(goods.sizes.join(" / ")) + "</dd></dl>";
        }

        if (commentBox) {
            commentBox.innerHTML = (goods.comments || []).map(function (item) {
                return ''
                    + '<div class="lyh-comment">'
                    + '  <img class="lyh-comment-avatar" src="' + LYH.escape(item.avatar) + '" alt="用户头像">'
                    + '  <div class="lyh-comment-body">'
                    + '    <div class="lyh-comment-head">'
                    + "      <span>" + LYH.escape(item.user) + "</span>"
                    + "      <span>" + LYH.escape(item.time) + "</span>"
                    + "    </div>"
                    + "    <div>" + LYH.stars(item.star) + "</div>"
                    + '    <p class="lyh-comment-text">' + LYH.escape(item.text) + "</p>"
                    + '    <div class="lyh-comment-tags">'
                    + (item.tags || []).map(function (tag) { return "<span>" + LYH.escape(tag) + "</span>"; }).join("")
                    + "    </div>"
                    + '    <div class="lyh-comment-head lyh-mt-10"><span>规格：' + LYH.escape(item.spec) + "</span></div>"
                    + "  </div>"
                    + "</div>";
            }).join("");
        }

        lyhSetText(".lyh-comment-total-js", goods.commentTotal || 0);
    }

    /* ---------------- 主信息渲染 ---------------- */
    function lyhRenderMain(goods) {
        document.title = goods.title + " - 24002120622 林奕含";
        lyhSetText(".lyh-detail-title-js", goods.title);
        lyhSetText(".lyh-detail-price-js", LYH.money(goods.price));
        lyhSetText(".lyh-detail-origin-js", "¥" + LYH.money(goods.originPrice));
        lyhSetText(".lyh-detail-save-js", "立省 " + LYH.money(goods.originPrice - goods.price) + " 元");
        lyhSetText(".lyh-detail-brand-js", goods.brand);
        lyhSetText(".lyh-detail-sales-js", LYH.money(goods.sales));
        lyhSetText(".lyh-detail-stock-js", LYH.money(goods.stock));
        lyhSetText(".lyh-detail-sub-js", (goods.tags || []).join(" · "));
        lyhSetText(".lyh-crumb-cate-js", goods.categoryName);
        lyhSetText(".lyh-crumb-title-js", goods.title.slice(0, 18) + "…");
        Array.prototype.forEach.call(document.querySelectorAll(".lyh-crumb-cate-js"), function (node) {
            node.setAttribute("href", "list.html?cate=" + goods.categoryId);
        });
        var starNode = document.querySelector(".lyh-detail-star-js");
        if (starNode) {
            starNode.innerHTML = LYH.stars(goods.rating) + " " + goods.rating + " 分";
        }

        var serviceBox = document.querySelector(".lyh-detail-service-js");
        if (serviceBox) {
            serviceBox.innerHTML = (goods.services || []).map(function (text) {
                return "<span>" + LYH.icon("check") + LYH.escape(text) + "</span>";
            }).join("");
        }
    }

    /* ---------------- 加入购物车 / 立即购买 / 收藏 ---------------- */
    function lyhInitActions() {
        var addBtn = document.querySelector(".lyh-detail-add-js");
        var buyBtn = document.querySelector(".lyh-detail-buy-js");
        var favBtn = document.querySelector(".lyh-detail-fav-js");

        function lyhSpecText() {
            return lyhState.color + " / " + lyhState.size;
        }

        if (addBtn) {
            addBtn.addEventListener("click", function () {
                var total = LYH.cart.add(lyhGoods, lyhState.num, lyhSpecText());
                LYH.toast("已加入购物车，当前共 " + total + " 件");
            });
        }
        if (buyBtn) {
            buyBtn.addEventListener("click", function () {
                LYH.cart.add(lyhGoods, lyhState.num, lyhSpecText());
                LYH.toast("已下单，正在前往购物车结算");
                window.setTimeout(function () {
                    window.location.href = "cart.html";
                }, 800);
            });
        }
        if (favBtn) {
            var on = LYH.fav.has(lyhGoods.id);
            favBtn.classList.toggle("lyh-btn-primary", on);
            favBtn.classList.toggle("lyh-btn-gray", !on);
            favBtn.addEventListener("click", function () {
                var now = LYH.fav.toggle(lyhGoods.id);
                favBtn.classList.toggle("lyh-btn-primary", now);
                favBtn.classList.toggle("lyh-btn-gray", !now);
                LYH.toast(now ? "已收藏，可在会员中心查看" : "已取消收藏");
            });
        }
    }

    /* ---------------- 猜你喜欢 ---------------- */
    function lyhInitAside(list, currentId) {
        var box = document.querySelector(".lyh-aside-list-js");
        if (!box) {
            return;
        }
        box.innerHTML = list.filter(function (item) {
            return item.id !== currentId;
        }).slice(0, 4).map(function (item) {
            return ''
                + '<a class="lyh-aside-goods" href="detail.html?id=' + LYH.escape(item.id) + '">'
                + '  <img src="' + LYH.escape(item.image) + '" alt="' + LYH.escape(item.title) + '">'
                + '  <span class="lyh-aside-goods-info">'
                + '    <span class="lyh-ellipsis-2">' + LYH.escape(item.title) + "</span>"
                + '    <span class="lyh-price"><span class="lyh-price-now"><span class="lyh-price-symbol">¥</span>'
                + LYH.money(item.price) + "</span></span>"
                + "  </span>"
                + "</a>";
        }).join("");
    }

    /* ---------------- 初始化 ---------------- */
    LYH.fetchJson("goods-detail.json").then(function (res) {
        var goods = res.data;
        var wanted = LYH.query("id");
        if (wanted && wanted !== goods.id) {
            return LYH.fetchJson("goods.json").then(function (list) {
                var found = list.data.list.filter(function (item) {
                    return item.id === wanted;
                })[0];
                if (!found) {
                    return goods;
                }
                /* 用列表数据覆盖基本信息，并补充详情页专属字段 */
                var merged = Object.assign({}, goods, found);
                var index = Number(String(found.image).replace(/[^\d]/g, ""));
                var series = [0, 1, 2].map(function (step) {
                    return "images/goods/g-" + String(index + step).padStart(2, "0") + ".svg";
                });
                merged.thumbs = series;
                merged.detailImages = series;
                return merged;
            });
        }
        return goods;
    }).then(function (goods) {
        lyhGoods = goods;
        window.LYH_GOODS_TITLES = [goods.title];
        lyhRenderMain(goods);
        lyhInitGallery(goods);
        lyhInitSpecs(goods);
        lyhInitStepper();
        lyhInitTabs();
        lyhInitContent(goods);
        lyhInitActions();
        var on = LYH.fav.has(goods.id);
        var favBtn = document.querySelector(".lyh-detail-fav-js");
        if (favBtn) {
            favBtn.classList.toggle("lyh-btn-primary", on);
            favBtn.classList.toggle("lyh-btn-gray", !on);
        }
        return LYH.fetchJson("goods-hot.json");
    }).then(function (hot) {
        lyhInitAside(hot.data, lyhGoods ? lyhGoods.id : "");
    }).catch(function () {
        LYH.toast("商品详情加载失败，请稍后重试", "error");
    });
})();
