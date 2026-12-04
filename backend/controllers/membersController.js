/**
 * 会员控制器（MVC 的 Controller 层）
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 */
const model = require("../models/membersModel");
const store = require("../utils/jsonStore");
const db = require("../config/db");
const { ok, fail } = require("../utils/respond");

function fallbackList(query) {
    const params = query || {};
    const keyword = (params.keyword || "").trim();
    const page = Math.max(1, Number(params.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(params.pageSize) || 20));
    let list = store.data("members.json");

    if (keyword) {
        list = list.filter(function (item) {
            return item.nickname.indexOf(keyword) !== -1
                || item.phone.indexOf(keyword) !== -1
                || item.level.indexOf(keyword) !== -1;
        });
    }
    return {
        total: list.length,
        page: page,
        pageSize: pageSize,
        list: list.slice((page - 1) * pageSize, page * pageSize)
    };
}

async function list(req, res) {
    try {
        if (!db.isReady()) {
            return ok(res, fallbackList(req.query), "数据库未配置，使用本地数据");
        }
        ok(res, await model.list(req.query));
    } catch (err) {
        console.error("[members] 列表查询失败：", err.message);
        fail(res, "会员列表查询失败");
    }
}

async function detail(req, res) {
    try {
        if (!db.isReady()) {
            const found = store.data("members.json").filter(function (item) {
                return item.id === req.params.id;
            })[0];
            return found ? ok(res, found) : fail(res, "会员不存在", 404);
        }
        const found = await model.findById(req.params.id);
        found ? ok(res, found) : fail(res, "会员不存在", 404);
    } catch (err) {
        console.error("[members] 详情查询失败：", err.message);
        fail(res, "会员详情查询失败");
    }
}

async function create(req, res) {
    if (!db.isReady()) {
        return fail(res, "数据库未配置，暂不能新增会员", 503);
    }
    try {
        ok(res, await model.create(req.body || {}), "会员新增成功");
    } catch (err) {
        console.error("[members] 新增失败：", err.message);
        fail(res, "会员新增失败");
    }
}

async function update(req, res) {
    if (!db.isReady()) {
        return fail(res, "数据库未配置，暂不能修改会员", 503);
    }
    try {
        const updated = await model.update(req.params.id, req.body || {});
        updated ? ok(res, updated, "会员修改成功") : fail(res, "会员不存在", 404);
    } catch (err) {
        console.error("[members] 修改失败：", err.message);
        fail(res, "会员修改失败");
    }
}

async function remove(req, res) {
    if (!db.isReady()) {
        return fail(res, "数据库未配置，暂不能删除会员", 503);
    }
    try {
        const removed = await model.remove(req.params.id);
        removed ? ok(res, null, "会员删除成功") : fail(res, "会员不存在", 404);
    } catch (err) {
        console.error("[members] 删除失败：", err.message);
        fail(res, "会员删除失败");
    }
}

module.exports = { list, detail, create, update, remove };
