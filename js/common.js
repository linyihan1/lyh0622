/* ==========================================================================
   唯品会特卖商城 · 公共脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   说明：接口请求（fetch + 本地降级）、购物车本地存储、轻提示、商品卡片渲染、
        头部交互、回到顶部等公共能力，供所有页面复用。
   命名：全局对象 LYH，函数与变量均以 lyh 语义命名，类名统一 lin_yihan- 前缀。
   ========================================================================== */
window.LYH = (function () {
    "use strict";

    var lyhApiBase = "mock/";
    var lyhCartKey = "lyh_cart_v1";
    var lyhFavKey = "lyh_fav_v1";
    var lyhUserKey = "lyh_user_v1";
    var lyhAccountsKey = "lyh_accounts_v1";

    /* ---------------- 基础工具 ---------------- */

    function lyhEscape(text) {
        return String(text === undefined || text === null ? "" : text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function lyhMoney(value) {
        var num = Number(value) || 0;
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    }

    function lyhQuery(name) {
        var params = new URLSearchParams(window.location.search);
        return params.get(name) || "";
    }

    function lyhReadStore(key, fallback) {
        try {
            var raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            return fallback;
        }
    }

    function lyhWriteStore(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch (err) {
            /* 隐私模式下忽略写入失败 */
        }
    }

    function lyhIcon(name, solid) {
        var id = solid ? "#lin_yihan-i-s-" : "#lin_yihan-i-";
        return '<svg class="lin_yihan-icon" aria-hidden="true"><use href="' + id + name + '"></use></svg>';
    }

    /* ---------------- 接口请求：fetch 优先，本地数据降级 ---------------- */

    var lyhFallbackTipShown = false;

    function lyhShowApiWarn() {
        if (lyhFallbackTipShown) {
            return;
        }
        lyhFallbackTipShown = true;
        var bar = document.querySelector(".lin_yihan-api-warn");
        if (bar) {
            bar.classList.add("lin_yihan-api-warn-show");
        }
    }

    function lyhFetchJson(file, fallbackData) {
        var url = file;
        if (url.indexOf("http") !== 0 && url.indexOf("/") !== 0) {
            url = lyhApiBase + file;
        }
        return fetch(url, { cache: "no-store" })
            .then(function (res) {
                if (!res.ok) {
                    throw new Error("接口返回状态 " + res.status);
                }
                return res.json();
            })
            .catch(function (err) {
                var pool = window.LYH_MOCK_FALLBACK || {};
                var local = pool[file] || pool["mock/" + file] || fallbackData;
                if (!local) {
                    throw err;
                }
                lyhShowApiWarn();
                return local;
            });
    }

    /* ---------------- 轻提示 ---------------- */

    function lyhToast(message, type) {
        var wrap = document.querySelector(".lin_yihan-toast-wrap");
        if (!wrap) {
            wrap = document.createElement("div");
            wrap.className = "lin_yihan-toast-wrap";
            document.body.appendChild(wrap);
        }
        var kind = type === "error" ? "err" : "ok";
        var node = document.createElement("div");
        node.className = "lin_yihan-toast lin_yihan-toast-" + kind;
        node.innerHTML = lyhIcon(kind === "ok" ? "check" : "warning") + "<span>" + lyhEscape(message) + "</span>";
        wrap.appendChild(node);
        window.setTimeout(function () {
            node.style.transition = "opacity .25s";
            node.style.opacity = "0";
            window.setTimeout(function () {
                if (node.parentNode) {
                    node.parentNode.removeChild(node);
                }
            }, 260);
        }, 2000);
    }

    /* ---------------- 购物车（localStorage 持久化） ---------------- */

    var lyhCart = {
        list: function () {
            return lyhReadStore(lyhCartKey, []);
        },
        save: function (list) {
            lyhWriteStore(lyhCartKey, list);
            lyhCart.refreshBadge();
            return list;
        },
        add: function (goods, num, spec) {
            var list = lyhCart.list();
            var count = num || 1;
            var specText = spec || "默认";
            var key = goods.id + "|" + specText;
            var found = null;
            var i;
            for (i = 0; i < list.length; i++) {
                if (list[i].key === key) {
                    found = list[i];
                    break;
                }
            }
            if (found) {
                found.num += count;
            } else {
                list.push({
                    key: key,
                    id: goods.id,
                    title: goods.title,
                    image: goods.image,
                    brand: goods.brand,
                    price: goods.price,
                    originPrice: goods.originPrice,
                    spec: specText,
                    num: count,
                    checked: true
                });
            }
            lyhCart.save(list);
            return found ? found.num : count;
        },
        remove: function (key) {
            var list = lyhCart.list().filter(function (item) {
                return item.key !== key;
            });
            return lyhCart.save(list);
        },
        update: function (key, num) {
            var list = lyhCart.list();
            list.forEach(function (item) {
                if (item.key === key) {
                    item.num = Math.max(1, Math.min(99, num));
                }
            });
            lyhCart.save(list);
            return list;
        },
        count: function () {
            return lyhCart.list().reduce(function (sum, item) {
                return sum + item.num;
            }, 0);
        },
        total: function () {
            return lyhCart.list().reduce(function (sum, item) {
                return sum + (item.checked ? item.price * item.num : 0);
            }, 0);
        },
        checkedCount: function () {
            return lyhCart.list().reduce(function (sum, item) {
                return sum + (item.checked ? item.num : 0);
            }, 0);
        },
        clear: function () {
            return lyhCart.save([]);
        },
        refreshBadge: function () {
            var nodes = document.querySelectorAll("[data-lin_yihan-cart-num]");
            var total = lyhCart.count();
            Array.prototype.forEach.call(nodes, function (node) {
                node.textContent = total;
                /* 数量为 0 时不显示角标，更接近 App 的观感 */
                node.style.display = total > 0 ? "" : "none";
            });
        }
    };

    /* ---------------- 收藏 ---------------- */

    var lyhFav = {
        list: function () {
            return lyhReadStore(lyhFavKey, []);
        },
        has: function (id) {
            return lyhFav.list().indexOf(id) > -1;
        },
        toggle: function (id) {
            var list = lyhFav.list();
            var idx = list.indexOf(id);
            if (idx > -1) {
                list.splice(idx, 1);
            } else {
                list.push(id);
            }
            lyhWriteStore(lyhFavKey, list);
            return idx === -1;
        }
    };

    /* ---------------- 用户 ---------------- */

    var lyhUser = {
        get: function () {
            return lyhReadStore(lyhUserKey, null);
        },
        set: function (data) {
            lyhWriteStore(lyhUserKey, data);
            return data;
        },
        name: function () {
            var data = lyhUser.get();
            return (data && data.nickname) || "林奕含";
        }
    };

    /* ---------------- 登录态与后台鉴权（路径 C：前端模拟 token 校验） ---------------- */

    var lyhTokenKey = "lyh_token_v1";

    function lyhToken() {
        return lyhReadStore(lyhTokenKey, "");
    }

    function lyhSetToken(token) {
        lyhWriteStore(lyhTokenKey, token);
    }

    function lyhClearToken() {
        try {
            window.localStorage.removeItem(lyhTokenKey);
        } catch (err) {
            /* 忽略隐私模式下的异常 */
        }
    }

    /* 后台页面守卫：无 token 直接跳转登录页，并携带回跳地址 */
    function lyhRequireLogin() {
        if (lyhToken()) {
            return true;
        }
        var back = window.location.pathname.split("/").pop() + window.location.search;
        window.location.replace("login.html?redirect=" + encodeURIComponent(back || "admin.html"));
        return false;
    }

    /* 模拟受保护接口：统一校验 token，未登录返回 401，调用方统一拦截 */
    function lyhSecureApi(handler) {
        return new Promise(function (resolve, reject) {
            if (!lyhToken()) {
                reject({ code: 401, message: "未登录", data: null });
                return;
            }
            resolve(handler());
        });
    }

    var lyhAuth = {
        token: lyhToken,
        set: lyhSetToken,
        clear: lyhClearToken,
        requireLogin: lyhRequireLogin,
        secureApi: lyhSecureApi
    };

    /* ---------------- 密码哈希（演示用 djb2，非生产级加密） ---------------- */
    function lyhHash(text) {
        var hash = 5381;
        var i;
        for (i = 0; i < text.length; i++) {
            hash = ((hash << 5) + hash) + text.charCodeAt(i);
            hash = hash & 0xffffffff;
        }
        return ("00000000" + (hash >>> 0).toString(16)).slice(-8);
    }

    /* ---------------- 注册账户管理（本地持久化，路径 C mock 接口的前端实现） ---------------- */
    var lyhAccounts = {
        all: function () {
            return lyhReadStore(lyhAccountsKey, []);
        },
        exists: function (phone) {
            return lyhAccounts.all().some(function (item) {
                return item.phone === phone;
            });
        },
        add: function (account) {
            var list = lyhAccounts.all();
            var record = {
                phone: account.phone,
                nickname: account.nickname,
                password: lyhHash(account.password),
                createdAt: new Date().toISOString().slice(0, 10)
            };
            list.push(record);
            lyhWriteStore(lyhAccountsKey, list);
            return record;
        },
        verify: function (phone, password) {
            var target = lyhAccounts.all().filter(function (item) {
                return item.phone === phone;
            })[0];
            if (!target) {
                return null;
            }
            return target.password === lyhHash(password) ? target : false;
        }
    };

    /* ---------------- 通用渲染片段 ---------------- */

    function lyhStars(score) {
        var full = Math.round(Number(score) || 0);
        var html = '<span class="lin_yihan-stars">';
        var i;
        for (i = 0; i < 5; i++) {
            html += lyhIcon("star", i < full);
                }
        html += "</span>";
        return html;
    }

    function lyhGoodsCard(goods) {
        var favOn = lyhFav.has(goods.id) ? " lin_yihan-goods-fav-on" : "";
        var tag = (goods.tags && goods.tags[0]) || "特卖";
        return ''
            + '<div class="lin_yihan-goods-card" data-lin_yihan-id="' + lyhEscape(goods.id) + '">'
            + '  <div class="lin_yihan-goods-img">'
            + '    <a class="lin_yihan-goods-link" href="detail.html?id=' + encodeURIComponent(goods.id) + '">'
            + '      <img src="' + lyhEscape(goods.image) + '" alt="' + lyhEscape(goods.title) + '">'
            + "    </a>"
            + '    <span class="lin_yihan-goods-discount">' + lyhEscape(goods.discount) + "</span>"
            + '    <button type="button" class="lin_yihan-goods-fav' + favOn + '" data-lin_yihan-fav="' + lyhEscape(goods.id) + '">'
            + lyhIcon("heart", true) + "</button>"
            + "  </div>"
            + '  <div class="lin_yihan-goods-info">'
            + '    <p class="lin_yihan-goods-brand">' + lyhEscape(goods.brand) + "</p>"
            + '    <a class="lin_yihan-goods-link" href="detail.html?id=' + encodeURIComponent(goods.id) + '">'
            + '      <p class="lin_yihan-goods-title lin_yihan-ellipsis-2">' + lyhEscape(goods.title) + "</p>"
            + "    </a>"
            + '    <p class="lin_yihan-price">'
            + '      <span class="lin_yihan-price-now"><span class="lin_yihan-price-symbol">¥</span>' + lyhMoney(goods.price) + "</span>"
            + '      <span class="lin_yihan-price-old">¥' + lyhMoney(goods.originPrice) + "</span>"
            + "    </p>"
            + '    <div class="lin_yihan-goods-metas">'
            + "      <span>已售 " + lyhMoney(goods.sales) + "</span>"
            + '      <span class="lin_yihan-goods-tag">' + lyhEscape(tag) + "</span>"
            + "    </div>"
            + "  </div>"
            + "</div>";
    }

    function lyhRenderGoods(box, list) {
        if (!box) {
            return;
        }
        box.innerHTML = list.map(lyhGoodsCard).join("");
    }

    function lyhSkeleton(box, count) {
        if (!box) {
            return;
        }
        var html = "";
        var i;
        for (i = 0; i < (count || 8); i++) {
            html += '<div class="lin_yihan-skeleton lin_yihan-skeleton-card"></div>';
        }
        box.innerHTML = html;
    }

    function lyhEmpty(box, image, text, buttonText, buttonLink) {
        if (!box) {
            return;
        }
        box.innerHTML = ''
            + '<div class="lin_yihan-empty">'
            + '  <img src="' + image + '" alt="暂无数据">'
            + "  <p>" + lyhEscape(text) + "</p>"
            + (buttonText ? '<a class="lin_yihan-btn lin_yihan-btn-plain" href="' + buttonLink + '">' + lyhEscape(buttonText) + "</a>" : "")
            + "</div>";
    }

    /* ---------------- 头部公共交互 ---------------- */

    var lyhHotKeywords = ["毛呢大衣", "小白鞋", "精华液", "托特包", "口红", "羽绒服", "智能手表", "坚果礼盒"];

    function lyhInitSearch() {
        var boxes = document.querySelectorAll(".lin_yihan-search");
        Array.prototype.forEach.call(boxes, function (box) {
            var input = box.querySelector(".lin_yihan-search-input");
            var panel = box.querySelector(".lin_yihan-search-hot");
            var btn = box.querySelector(".lin_yihan-search-btn");
            if (!input || !panel) {
                return;
            }

            function lyhRenderHot(keyword) {
                var words = lyhHotKeywords.slice(0);
                var titles = window.LYH_GOODS_TITLES || [];
                if (keyword) {
                    var lower = keyword.toLowerCase();
                    words = titles.filter(function (item) {
                        return item.toLowerCase().indexOf(lower) > -1;
                    }).slice(0, 8);
                    if (!words.length) {
                        panel.innerHTML = '<p class="lin_yihan-search-hot-empty">没有找到相关商品，试试其他关键词</p>';
                        return;
                    }
                }
                var html = '<p class="lin_yihan-search-hot-title">' + (keyword ? "猜你想搜" : "热门搜索") + "</p>";
                words.slice(0, 8).forEach(function (word, index) {
                    html += '<span class="lin_yihan-search-hot-item" data-lin_yihan-keyword="' + lyhEscape(word) + '">'
                        + "<span>" + (index + 1) + "</span>" + lyhEscape(word) + "</span>";
                });
                panel.innerHTML = html;
            }

            input.addEventListener("focus", function () {
                lyhRenderHot(input.value.trim());
                panel.classList.add("lin_yihan-search-hot-show");
            });

            input.addEventListener("input", function () {
                lyhRenderHot(input.value.trim());
                panel.classList.add("lin_yihan-search-hot-show");
            });

            document.addEventListener("click", function (event) {
                if (!box.contains(event.target)) {
                    panel.classList.remove("lin_yihan-search-hot-show");
                }
            });

            panel.addEventListener("click", function (event) {
                var item = event.target.closest("[data-lin_yihan-keyword]");
                if (!item) {
                    return;
                }
                input.value = item.getAttribute("data-lin_yihan-keyword");
                panel.classList.remove("lin_yihan-search-hot-show");
                lyhDoSearch(input.value);
            });

            function lyhDoSearch(keyword) {
                var word = (keyword || "").trim();
                if (!word) {
                    lyhToast("请输入要搜索的商品关键词", "error");
                    return;
                }
                window.location.href = "list.html?keyword=" + encodeURIComponent(word);
            }

            if (btn) {
                btn.addEventListener("click", function () {
                    lyhDoSearch(input.value);
                });
            }
            input.addEventListener("keydown", function (event) {
                if (event.key === "Enter") {
                    lyhDoSearch(input.value);
                }
            });
        });
    }

    function lyhInitCity() {
        var cityNode = document.querySelector(".lin_yihan-topbar-city");
        if (!cityNode) {
            return;
        }
        var cities = ["广州市", "大连市", "北京市", "上海市", "杭州市", "成都市"];
        var nameNode = cityNode.querySelector("span");
        cityNode.addEventListener("click", function () {
            var idx = cities.indexOf(nameNode.textContent.trim());
            nameNode.textContent = cities[(idx + 1) % cities.length];
            lyhToast("已切换到 " + nameNode.textContent);
        });
    }

    function lyhInitCartEntry() {
        var nodes = document.querySelectorAll("[data-lin_yihan-cart-entry]");
        Array.prototype.forEach.call(nodes, function (node) {
            node.addEventListener("click", function () {
                window.location.href = "cart.html";
            });
        });
    }

    function lyhInitBackTop() {
        var btn = document.querySelector(".lin_yihan-to-top");
        if (!btn) {
            return;
        }
        function lyhSync() {
            if (window.pageYOffset > 400) {
                btn.classList.add("lin_yihan-to-top-show");
            } else {
                btn.classList.remove("lin_yihan-to-top-show");
            }
        }
        window.addEventListener("scroll", lyhSync);
        btn.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
        lyhSync();
    }

    function lyhInitUser() {
        var nodes = document.querySelectorAll("[data-lin_yihan-username]");
        Array.prototype.forEach.call(nodes, function (node) {
            node.textContent = lyhUser.name();
        });
    }

    function lyhInitNav() {
        var file = window.location.pathname.split("/").pop() || "index.html";
        var nodes = document.querySelectorAll("[data-lin_yihan-nav]");
        Array.prototype.forEach.call(nodes, function (node) {
            if (node.getAttribute("data-lin_yihan-nav") === file) {
                node.classList.add("lin_yihan-nav-active");
            }
        });
    }

    /* 商品卡片上的收藏按钮：委托到 document，兼容动态渲染 */
    function lyhInitFavDelegate() {
        document.addEventListener("click", function (event) {
            var btn = event.target.closest("[data-lin_yihan-fav]");
            if (!btn) {
                return;
            }
            event.preventDefault();
            var id = btn.getAttribute("data-lin_yihan-fav");
            var on = lyhFav.toggle(id);
            btn.classList.toggle("lin_yihan-goods-fav-on", on);
            lyhToast(on ? "已收藏，可在会员中心查看" : "已取消收藏");
        });
    }

    /* 加入购物车按钮：data-lin_yihan-add="商品ID" */
    function lyhInitAddDelegate(loader) {
        document.addEventListener("click", function (event) {
            var btn = event.target.closest("[data-lin_yihan-add]");
            if (!btn) {
                return;
            }
            event.preventDefault();
            var id = btn.getAttribute("data-lin_yihan-add");
            loader(id).then(function (goods) {
                if (!goods) {
                    lyhToast("商品信息获取失败，请稍后重试", "error");
                    return;
                }
                lyhCart.add(goods, 1, btn.getAttribute("data-lin_yihan-spec") || "默认");
                lyhToast("已加入购物车");
            });
        });
    }

    function lyhInit() {
        lyhInitSearch();
        lyhInitCity();
        lyhInitCartEntry();
        lyhInitBackTop();
        lyhInitUser();
        lyhInitNav();
        lyhInitFavDelegate();
        lyhCart.refreshBadge();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", lyhInit);
    } else {
        lyhInit();
    }

    return {
        apiBase: lyhApiBase,
        escape: lyhEscape,
        money: lyhMoney,
        query: lyhQuery,
        icon: lyhIcon,
        stars: lyhStars,
        toast: lyhToast,
        fetchJson: lyhFetchJson,
        card: lyhGoodsCard,
        renderGoods: lyhRenderGoods,
        skeleton: lyhSkeleton,
        empty: lyhEmpty,
        hotKeywords: lyhHotKeywords,
        cart: lyhCart,
        fav: lyhFav,
        user: lyhUser,
        auth: lyhAuth,
        hash: lyhHash,
        accounts: lyhAccounts,
        initAddDelegate: lyhInitAddDelegate,
        refreshBadge: lyhCart.refreshBadge
    };
})();
