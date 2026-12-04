/**
 * 公共数据与看板控制器
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：轮播、分类、品牌、场次、帮助等只读数据统一从 frontend/mock 读取。
 */
const store = require("../utils/jsonStore");
const { ok, fail } = require("../utils/respond");

function resource(name) {
    return function (req, res) {
        try {
            ok(res, store.data(name + ".json"));
        } catch (err) {
            console.error("[data] 读取 " + name + " 失败：", err.message);
            fail(res, "数据读取失败");
        }
    };
}

function stats(req, res) {
    try {
        ok(res, store.data("admin-stats.json"));
    } catch (err) {
        console.error("[stats] 读取看板数据失败：", err.message);
        fail(res, "看板数据读取失败");
    }
}

module.exports = { resource, stats };
