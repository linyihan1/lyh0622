/**
 * 登录控制器
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：演示账号登录，成功后下发 token；真实项目应改为查询用户表并校验密码哈希。
 */
const { ok, fail } = require("../utils/respond");

const DEMO_PHONE = "13800006622";
const DEMO_PASSWORD = "lyh24002120622";

function login(req, res) {
    const body = req.body || {};
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!phone || !password) {
        return fail(res, "请输入手机号和密码");
    }
    if (phone !== DEMO_PHONE || password !== DEMO_PASSWORD) {
        return fail(res, "手机号或密码不正确");
    }

    const token = "lyh-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
    console.log("[auth] 登录成功：" + phone);
    ok(res, { token: token, nickname: "林奕含" }, "登录成功");
}

module.exports = { login };
