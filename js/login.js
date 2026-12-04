/* ==========================================================================
   唯品会特卖商城 · 登录页脚本
   学号：24002120622   姓名：林奕含   班级：商务24006
   时间：2026-12-04
   JavaScript 效果：登录/注册切换、canvas 图形验证码、验证码刷新、
                  短信验证码倒计时、密码显示隐藏、表单校验与提交
   ========================================================================== */
(function () {
    "use strict";

    var lyhMode = "login";
    var lyhCaptcha = "";
    var lyhSmsTimer = null;
    var lyhSmsLeft = 0;

    /* ---------------- 图形验证码（canvas 绘制） ---------------- */
    function lyhDrawCaptcha() {
        var canvas = document.querySelector(".lin_yihan-login-captcha-js");
        if (!canvas || !canvas.getContext) {
            return;
        }
        var ctx = canvas.getContext("2d");
        var chars = "ABCDEFGHJKLMNPQRSTUVWXY3456789";
        var width = canvas.width;
        var height = canvas.height;
        lyhCaptcha = "";
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#fdf2f7";
        ctx.fillRect(0, 0, width, height);

        var i;
        for (i = 0; i < 4; i++) {
            var text = chars.charAt(Math.floor(Math.random() * chars.length));
            lyhCaptcha += text;
            ctx.save();
            ctx.translate(22 + i * 32, height / 2 + 9);
            ctx.rotate((Math.random() - 0.5) * 0.6);
            ctx.font = "bold " + (22 + Math.floor(Math.random() * 5)) + "px Microsoft YaHei, sans-serif";
            ctx.fillStyle = ["#f10180", "#7b3ff2", "#ff6a00", "#1677ff"][i % 4];
            ctx.fillText(text, 0, 0);
            ctx.restore();
        }
        for (i = 0; i < 5; i++) {
            ctx.beginPath();
            ctx.strokeStyle = "rgba(241,1,128," + (0.18 + Math.random() * 0.3) + ")";
            ctx.moveTo(Math.random() * width, Math.random() * height);
            ctx.lineTo(Math.random() * width, Math.random() * height);
            ctx.stroke();
        }
    }

    /* ---------------- 表单提示 ---------------- */
    function lyhTip(text, ok) {
        var box = document.querySelector(".lin_yihan-login-tip-js");
        box.className = "lin_yihan-login-tip lin_yihan-login-tip-js lin_yihan-login-tip-show "
            + (ok ? "lin_yihan-login-tip-ok" : "lin_yihan-login-tip-err");
        box.textContent = text;
    }

    /* ---------------- 登录 / 注册切换 ---------------- */
    function lyhInitMode() {
        var tabs = document.querySelector(".lin_yihan-login-tabs");
        tabs.addEventListener("click", function (event) {
            var tab = event.target.closest("[data-lin_yihan-mode]");
            if (!tab) {
                return;
            }
            lyhMode = tab.getAttribute("data-lin_yihan-mode");
            Array.prototype.forEach.call(tabs.children, function (node) {
                node.classList.toggle("lin_yihan-login-tab-on", node === tab);
            });
            Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-register-only"), function (node) {
                node.classList.toggle("lin_yihan-hidden", lyhMode !== "register");
            });
            Array.prototype.forEach.call(document.querySelectorAll(".lin_yihan-login-submit-js"), function (node) {
                node.textContent = lyhMode === "register" ? "注册并登录" : "立即登录";
            });
            document.querySelector(".lin_yihan-login-tip-js").classList.remove("lin_yihan-login-tip-show");
        });
    }

    /* ---------------- 密码显示 / 隐藏 ---------------- */
    function lyhInitEye() {
        var eye = document.querySelector(".lin_yihan-login-eye-js");
        var input = document.querySelector('[data-lin_yihan-login="password"]');
        eye.addEventListener("click", function () {
            var show = input.type === "password";
            input.type = show ? "text" : "password";
            eye.innerHTML = LYH.icon(show ? "eye-off" : "eye");
        });
    }

    /* ---------------- 短信验证码倒计时 ---------------- */
    function lyhInitSms() {
        var btn = document.querySelector(".lin_yihan-login-sms-js");
        var phone = document.querySelector('[data-lin_yihan-login="phone"]');
        btn.addEventListener("click", function () {
            if (lyhSmsLeft > 0) {
                return;
            }
            if (!/^1[3-9]\d{9}$/.test(phone.value.trim())) {
                lyhTip("请输入正确的 11 位手机号后再获取验证码", false);
                return;
            }
            lyhSmsLeft = 60;
            btn.disabled = true;
            lyhTip("验证码已发送（演示验证码：8888）", true);
            lyhSmsTimer = window.setInterval(function () {
                lyhSmsLeft -= 1;
                btn.textContent = lyhSmsLeft + " 秒后重发";
                if (lyhSmsLeft <= 0) {
                    window.clearInterval(lyhSmsTimer);
                    btn.disabled = false;
                    btn.textContent = "获取验证码";
                }
            }, 1000);
            btn.textContent = lyhSmsLeft + " 秒后重发";
        });
    }

    /* ---------------- 记住登录状态 ---------------- */
    function lyhInitRemember() {
        var box = document.querySelector(".lin_yihan-login-remember-js");
        box.innerHTML = '<svg class="lin_yihan-icon" aria-hidden="true"><use href="#lin_yihan-i-s-check"></use></svg>';
        box.addEventListener("click", function () {
            box.classList.toggle("lin_yihan-checkbox-on");
        });
    }

    /* ---------------- 提交校验 ---------------- */
    function lyhInitSubmit() {
        var form = document.querySelector(".lin_yihan-login-form-js");
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var phone = form.querySelector('[data-lin_yihan-login="phone"]').value.trim();
            var password = form.querySelector('[data-lin_yihan-login="password"]').value;
            var captcha = form.querySelector('[data-lin_yihan-login="captcha"]').value.trim();
            var nickname = form.querySelector('[data-lin_yihan-login="nickname"]').value.trim();
            var smsCode = form.querySelector('[data-lin_yihan-login="smscode"]').value.trim();

            if (!/^1[3-9]\d{9}$/.test(phone)) {
                lyhTip("手机号格式不正确，请输入 11 位有效手机号", false);
                return;
            }
            if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
                lyhTip("密码需至少 8 位，且同时包含字母与数字", false);
                return;
            }
            if (captcha.toUpperCase() !== lyhCaptcha) {
                lyhTip("图形验证码不正确，点击图片可刷新", false);
                lyhDrawCaptcha();
                form.querySelector('[data-lin_yihan-login="captcha"]').value = "";
                return;
            }
            if (lyhMode === "register") {
                if (nickname.length < 2) {
                    lyhTip("昵称至少 2 个字符", false);
                    return;
                }
                if (smsCode !== "8888") {
                    lyhTip("短信验证码不正确（演示验证码为 8888）", false);
                    return;
                }
                if (LYH.accounts.exists(phone)) {
                    lyhTip("该手机号已注册，请直接登录", false);
                    return;
                }
                /* 注册接口：写入本地账户（密码经哈希存储） */
                LYH.accounts.add({ phone: phone, nickname: nickname, password: password });
            } else {
                /* 登录校验：演示账号 或 已注册账号（密码哈希比对） */
                var lyhDemoOk = (phone === "13800006622" && password === "lyh24002120622");
                var lyhRegAcc = LYH.accounts.verify(phone, password);
                if (!lyhDemoOk && !lyhRegAcc) {
                    lyhTip("手机号或密码不正确，请重试", false);
                    lyhDrawCaptcha();
                    form.querySelector('[data-lin_yihan-login="captcha"]').value = "";
                    return;
                }
                if (lyhRegAcc && !nickname) {
                    nickname = lyhRegAcc.nickname;
                }
            }

            var remember = document.querySelector(".lin_yihan-login-remember-js").classList.contains("lin_yihan-checkbox-on");
            /* 登录态保持：无论是否勾选，都写入会话（勾选仅用于演示"记住状态"语义） */
            LYH.user.set({
                nickname: nickname || "林奕含",
                studentNo: "24002120622",
                className: "商务24006",
                avatar: "images/avatar.svg",
                level: "白银会员",
                points: 2860,
                phone: phone.replace(/(\d{3})\d{4}(\d{4})/, "$1****$2"),
                email: "linyihan@example.com",
                gender: "女",
                birthday: "2006-03-18",
                signature: "品牌特卖的忠实用户，喜欢在换季时囤货。",
                notify: { sms: true, email: true, app: false },
                remember: remember,
                addresses: (LYH.user.get() || {}).addresses || []
            });

            /* 下发登录 token：后续后台页面与受保护操作凭此校验 */
            LYH.auth.set("lyh-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10));

            var lyhRedirect = LYH.query("redirect") || "member.html";
            lyhTip(lyhMode === "register" ? "注册成功，正在进入会员中心…" : "登录成功，正在进入会员中心…", true);
            LYH.toast(lyhMode === "register" ? "注册成功，欢迎加入唯品会" : "登录成功，欢迎回来");
            window.setTimeout(function () {
                window.location.href = lyhRedirect;
            }, 900);
        });
    }

    /* ---------------- 初始化 ---------------- */
    lyhDrawCaptcha();
    lyhInitMode();
    lyhInitEye();
    lyhInitSms();
    lyhInitRemember();
    lyhInitSubmit();

    /* register.html 或 ?mode=register 时默认进入注册模式 */
    if (window.location.pathname.indexOf("register.html") !== -1 || LYH.query("mode") === "register") {
        var lyhRegTab = document.querySelector('[data-lin_yihan-mode="register"]');
        if (lyhRegTab) {
            lyhRegTab.click();
        }
    }

    document.querySelector(".lin_yihan-login-captcha-js").addEventListener("click", function () {
        lyhDrawCaptcha();
        LYH.toast("验证码已刷新");
    });
})();
