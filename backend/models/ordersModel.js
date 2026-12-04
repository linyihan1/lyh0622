/**
 * 订单模型（MVC 的 Model 层）
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：负责 lyh_orders 表的读写，商品明细以 JSON 形式存放在 lyh_goods_json 字段。
 */
const { pool } = require("../config/db");

const COLUMNS = "lyh_id, lyh_time, lyh_total, lyh_count, lyh_status, lyh_goods_json";

function parseJson(value) {
    if (value === null || value === undefined || value === "") {
        return [];
    }
    if (typeof value === "object") {
        return value;
    }
    try {
        return JSON.parse(value);
    } catch (err) {
        return [];
    }
}

function mapRow(row) {
    return {
        id: row.lyh_id,
        time: String(row.lyh_time || "").slice(0, 16),
        total: Number(row.lyh_total),
        count: Number(row.lyh_count),
        status: row.lyh_status,
        goods: parseJson(row.lyh_goods_json)
    };
}

async function list(params) {
    const query = params || {};
    const keyword = query.keyword || "";
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const where = [];
    const args = [];

    if (keyword) {
        where.push("(lyh_id LIKE ? OR lyh_status LIKE ?)");
        args.push("%" + keyword + "%", "%" + keyword + "%");
    }

    const clause = where.length ? " WHERE " + where.join(" AND ") : "";
    const countRows = await pool.query("SELECT COUNT(*) AS total FROM lyh_orders" + clause, args);
    const rows = await pool.query(
        "SELECT " + COLUMNS + " FROM lyh_orders" + clause + " ORDER BY lyh_time DESC LIMIT ? OFFSET ?",
        args.concat([pageSize, (page - 1) * pageSize])
    );

    return {
        total: Number(countRows[0][0].total),
        page: page,
        pageSize: pageSize,
        list: rows[0].map(mapRow)
    };
}

async function findById(id) {
    const rows = await pool.query("SELECT " + COLUMNS + " FROM lyh_orders WHERE lyh_id = ? LIMIT 1", [id]);
    return rows[0][0] ? mapRow(rows[0][0]) : null;
}

async function create(data) {
    const id = data.id || "LYH" + Date.now();
    const goods = data.goods || [];
    const count = data.count || goods.reduce(function (sum, item) {
        return sum + (Number(item.num) || 1);
    }, 0);
    await pool.query(
        "INSERT INTO lyh_orders (lyh_id, lyh_time, lyh_total, lyh_count, lyh_status, lyh_goods_json) "
        + "VALUES (?, ?, ?, ?, ?, ?)",
        [
            id,
            data.time || new Date().toISOString().slice(0, 19).replace("T", " "),
            Number(data.total) || 0,
            Number(count) || 0,
            data.status || "待付款",
            JSON.stringify(goods)
        ]
    );
    return findById(id);
}

async function update(id, data) {
    const current = await findById(id);
    if (!current) {
        return null;
    }
    const next = Object.assign({}, current, data);
    await pool.query(
        "UPDATE lyh_orders SET lyh_time = ?, lyh_total = ?, lyh_count = ?, lyh_status = ?, lyh_goods_json = ? WHERE lyh_id = ?",
        [
            next.time,
            Number(next.total) || 0,
            Number(next.count) || 0,
            next.status,
            JSON.stringify(next.goods || []),
            id
        ]
    );
    return findById(id);
}

async function remove(id) {
    const result = await pool.query("DELETE FROM lyh_orders WHERE lyh_id = ?", [id]);
    return result[0].affectedRows > 0;
}

module.exports = { list, findById, create, update, remove, mapRow };
