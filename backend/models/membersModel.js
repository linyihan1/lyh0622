/**
 * 会员模型（MVC 的 Model 层）
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：负责 lyh_members 表的读写。
 */
const { pool } = require("../config/db");

const COLUMNS = "lyh_id, lyh_nickname, lyh_phone, lyh_level, lyh_points, lyh_orders, lyh_amount, lyh_join_date, lyh_status";

function mapRow(row) {
    return {
        id: row.lyh_id,
        nickname: row.lyh_nickname,
        phone: row.lyh_phone,
        level: row.lyh_level,
        points: Number(row.lyh_points),
        orders: Number(row.lyh_orders),
        amount: Number(row.lyh_amount),
        joinDate: String(row.lyh_join_date || "").slice(0, 10),
        status: row.lyh_status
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
        where.push("(lyh_nickname LIKE ? OR lyh_phone LIKE ? OR lyh_level LIKE ?)");
        args.push("%" + keyword + "%", "%" + keyword + "%", "%" + keyword + "%");
    }

    const clause = where.length ? " WHERE " + where.join(" AND ") : "";
    const countRows = await pool.query("SELECT COUNT(*) AS total FROM lyh_members" + clause, args);
    const rows = await pool.query(
        "SELECT " + COLUMNS + " FROM lyh_members" + clause + " ORDER BY lyh_points DESC LIMIT ? OFFSET ?",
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
    const rows = await pool.query("SELECT " + COLUMNS + " FROM lyh_members WHERE lyh_id = ? LIMIT 1", [id]);
    return rows[0][0] ? mapRow(rows[0][0]) : null;
}

async function create(data) {
    const id = data.id || "VIP" + Date.now();
    await pool.query(
        "INSERT INTO lyh_members (lyh_id, lyh_nickname, lyh_phone, lyh_level, lyh_points, lyh_orders, lyh_amount, lyh_join_date, lyh_status) "
        + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            id,
            data.nickname || "",
            data.phone || "",
            data.level || "普通会员",
            Number(data.points) || 0,
            Number(data.orders) || 0,
            Number(data.amount) || 0,
            data.joinDate || new Date().toISOString().slice(0, 10),
            data.status || "正常"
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
        "UPDATE lyh_members SET lyh_nickname = ?, lyh_phone = ?, lyh_level = ?, lyh_points = ?, "
        + "lyh_orders = ?, lyh_amount = ?, lyh_join_date = ?, lyh_status = ? WHERE lyh_id = ?",
        [
            next.nickname,
            next.phone,
            next.level,
            Number(next.points) || 0,
            Number(next.orders) || 0,
            Number(next.amount) || 0,
            next.joinDate,
            next.status,
            id
        ]
    );
    return findById(id);
}

async function remove(id) {
    const result = await pool.query("DELETE FROM lyh_members WHERE lyh_id = ?", [id]);
    return result[0].affectedRows > 0;
}

module.exports = { list, findById, create, update, remove, mapRow };
