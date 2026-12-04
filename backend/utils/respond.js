/**
 * 统一 JSON 响应
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 格式：{ "code": 0, "msg": "提示信息", "data": {...} }，code=0 表示成功，非 0 表示失败。
 */
function ok(res, data, msg) {
    res.json({ code: 0, msg: msg || "success", data: data === undefined ? null : data });
}

function fail(res, msg, code) {
    res.json({ code: typeof code === "number" ? code : 1, msg: msg || "操作失败", data: null });
}

module.exports = { ok, fail };
