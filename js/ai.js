/* ==========================================================================
   唯品会特卖商城 · AI 智能客服脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   说明：调用大模型（OpenAI 兼容接口）为帮助中心提供智能问答。
        密钥仅保存在本机浏览器 localStorage，不写入源码；
        未配置密钥或请求失败时自动降级为本地知识库检索，保证功能可演示。
   ========================================================================== */
(function () {
    "use strict";

    var lyhCfgKey = "lyh_ai_cfg_v1";
    var lyhFaq = [];
    var lyhHistory = [];
    var lyhBusy = false;

    var lyhSystemPrompt = "你是唯品会特卖商城的在线客服。请用简洁、礼貌的中文回答用户关于商品、"
        + "订单、支付、退换货、配送、优惠券的问题。回答不超过 120 字；无法确定时请引导用户查看帮助中心或联系人工客服。";

    function lyhReadCfg() {
        var def = {
            base: "https://api.deepseek.com/v1",
            model: "deepseek-chat",
            key: ""
        };
        try {
            var raw = window.localStorage.getItem(lyhCfgKey);
            if (!raw) {
                return def;
            }
            var saved = JSON.parse(raw);
            return {
                base: saved.base || def.base,
                model: saved.model || def.model,
                key: saved.key || ""
            };
        } catch (err) {
            return def;
        }
    }

    function lyhWriteCfg(cfg) {
        try {
            window.localStorage.setItem(lyhCfgKey, JSON.stringify(cfg));
        } catch (err) {
            LYH.toast("设置保存失败，请检查浏览器隐私模式设置", "error");
        }
    }

    /* ---------------- 本地知识库检索（未配置密钥时的降级方案） ---------------- */
    function lyhLocalAnswer(question) {
        var text = question.replace(/\s+/g, "");
        var best = null;
        var bestScore = 0;
        lyhFaq.forEach(function (item) {
            var score = 0;
            var target = item.q + item.a;
            for (var i = 0; i < text.length; i++) {
                if (target.indexOf(text.charAt(i)) > -1) {
                    score += 1;
                }
            }
            if (score > bestScore) {
                bestScore = score;
                best = item;
            }
        });
        if (best && bestScore >= 2) {
            return best.a;
        }
        return "暂时没有找到完全匹配的答案。您可以尝试搜索「退货」「包邮」「优惠券」「订单」等关键词，"
            + "或联系人工客服 400-000-0000（9:00-22:00）。";
    }

    /* ---------------- 消息渲染 ---------------- */
    function lyhAppend(role, text) {
        var log = document.querySelector(".lin_yihan-ai-log-js");
        var node = document.createElement("div");
        node.className = "lin_yihan-ai-msg lin_yihan-ai-msg-" + role;
        node.innerHTML = '<span class="lin_yihan-ai-avatar">' + (role === "user" ? "我" : "AI") + "</span>"
            + '<div class="lin_yihan-ai-bubble">' + LYH.escape(text) + "</div>";
        log.appendChild(node);
        log.scrollTop = log.scrollHeight;
        return node;
    }

    function lyhSetBusy(on) {
        lyhBusy = on;
        var btn = document.querySelector(".lin_yihan-ai-send-js");
        if (btn) {
            btn.disabled = on;
            btn.textContent = on ? "思考中…" : "发送";
        }
    }

    /* ---------------- 调用大模型 ---------------- */
    function lyhAskModel(cfg, question) {
        var url = cfg.base.replace(/\/+$/, "") + "/chat/completions";
        var messages = [{ role: "system", content: lyhSystemPrompt }]
            .concat(lyhHistory.slice(-8))
            .concat([{ role: "user", content: question }]);
        return fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + cfg.key
            },
            body: JSON.stringify({
                model: cfg.model,
                messages: messages,
                temperature: 0.3,
                max_tokens: 300
            })
        }).then(function (res) {
            if (!res.ok) {
                throw new Error("HTTP " + res.status);
            }
            return res.json();
        }).then(function (json) {
            var content = json && json.choices && json.choices[0]
                && json.choices[0].message && json.choices[0].message.content;
            if (!content) {
                throw new Error("返回内容为空");
            }
            return content.trim();
        });
    }

    function lyhSubmit() {
        if (lyhBusy) {
            return;
        }
        var input = document.querySelector(".lin_yihan-ai-text-js");
        var question = input.value.trim();
        if (!question) {
            LYH.toast("请输入你想咨询的问题", "error");
            return;
        }
        input.value = "";
        lyhAppend("user", question);
        var cfg = lyhReadCfg();
        lyhSetBusy(true);
        var pending = lyhAppend("bot", "正在为你查找答案…");

        function lyhReply(text, degraded) {
            pending.querySelector(".lin_yihan-ai-bubble").textContent = text;
            if (degraded) {
                var tip = document.createElement("p");
                tip.className = "lin_yihan-ai-degraded";
                tip.textContent = "当前为本地知识库模式：填写 API Key 后可获得大模型实时回答。";
                pending.appendChild(tip);
            }
            lyhHistory.push({ role: "user", content: question });
            lyhHistory.push({ role: "assistant", content: text });
            lyhSetBusy(false);
        }

        if (!cfg.key) {
            window.setTimeout(function () {
                lyhReply(lyhLocalAnswer(question), true);
            }, 400);
            return;
        }

        lyhAskModel(cfg, question).then(function (text) {
            lyhReply(text, false);
        }).catch(function () {
            lyhReply(lyhLocalAnswer(question), true);
        });
    }

    /* ---------------- 设置面板 ---------------- */
    function lyhInitConfig() {
        var cfg = lyhReadCfg();
        var base = document.querySelector(".lin_yihan-ai-base-js");
        var model = document.querySelector(".lin_yihan-ai-model-js");
        var key = document.querySelector(".lin_yihan-ai-key-js");
        base.value = cfg.base;
        model.value = cfg.model;
        key.value = cfg.key;

        document.querySelector(".lin_yihan-ai-config-toggle").addEventListener("click", function () {
            var panel = document.querySelector(".lin_yihan-ai-config");
            panel.classList.toggle("lin_yihan-hidden");
        });

        document.querySelector(".lin_yihan-ai-save-js").addEventListener("click", function () {
            var next = {
                base: base.value.trim() || "https://api.deepseek.com/v1",
                model: model.value.trim() || "deepseek-chat",
                key: key.value.trim()
            };
            lyhWriteCfg(next);
            LYH.toast(next.key ? "已保存，下一轮对话将调用大模型" : "已清空密钥，将使用本地知识库");
        });
    }

    function lyhInit() {
        var send = document.querySelector(".lin_yihan-ai-send-js");
        var input = document.querySelector(".lin_yihan-ai-text-js");
        if (!send || !input) {
            return;
        }
        send.addEventListener("click", lyhSubmit);
        input.addEventListener("keydown", function (event) {
            if (event.key === "Enter") {
                lyhSubmit();
            }
        });
        document.querySelector(".lin_yihan-ai-log-js").innerHTML = "";
        lyhAppend("bot", "你好，我是唯品会 AI 智能客服。可以问我退换货、配送、优惠券或订单相关的问题。");
        lyhInitConfig();
    }

    LYH.fetchJson("help.json").then(function (res) {
        lyhFaq = (res.data && res.data.faq) || [];
    }).catch(function () {
        lyhFaq = [];
    }).then(function () {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", lyhInit);
        } else {
            lyhInit();
        }
    });
})();
