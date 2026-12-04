/**
 * 商品模型（MVC 的 Model 层）
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：负责 lyh_goods 表的全部 SQL 读写，表名与字段名统一 lyh_ 前缀。
 */
const { pool } = require("../config/db");

const COLUMNS = [
    "lyh_id", "lyh_title", "lyh_brand", "lyh_category_id", "lyh_category_name",
    "lyh_price", "lyh_origin_price", "lyh_discount", "lyh_sales", "lyh_rating",
    "lyh_stock", "lyh_image", "lyh_tags", "lyh_sizes", "lyh_colors", "lyh_params",
    "lyh_desc", "lyh_free_ship", "lyh_is_on"
].join(", ");

function parseJson(value) {
    if (value === null || value === undefined || value === "") {
        return null;
    }
    if (typeof value === "object") {
        return value;
    }
    try {
        return JSON.parse(value);
    } catch (err) {
        return null;
    }
}

function mapRow(row) {
    return {
        id: row.lyh_id,
        title: row.lyh_title,
        brand: row.lyh_brand,
        categoryId: row.lyh_category_id,
        categoryName: row.lyh_category_name,
        price: Number(row.lyh_price),
        originPrice: Number(row.lyh_origin_price),
        discount: row.lyh_discount,
        sales: Number(row.lyh_sales),
        rating: Number(row.lyh_rating),
        stock: Number(row.lyh_stock),
        image: row.lyh_image,
        tags: parseJson(row.lyh_tags) || [],
        sizes: parseJson(row.lyh_sizes) || [],
        colors: parseJson(row.lyh_colors) || [],
        params: parseJson(row.lyh_params) || {},
        desc: row.lyh_desc || "",
        freeShip: !!row.lyh_free_ship,
        on: !!row.lyh_is_on
    };
}

async function list(params) {
    const query = params || {};
    const keyword = query.keyword || "";
    const category = query.category || "";
    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 20));
    const where = [];
    const args = [];

    if (keyword) {
        where.push("(lyh_title LIKE ? OR lyh_brand LIKE ?)");
        args.push("%" + keyword + "%", "%" + keyword + "%");
    }
    if (category && category !== "all") {
        where.push("lyh_category_id = ?");
        args.push(category);
    }

    const clause = where.length ? " WHERE " + where.join(" AND ") : "";
    const countRows = await pool.query("SELECT COUNT(*) AS total FROM lyh_goods" + clause, args);
    const rows = await pool.query(
        "SELECT " + COLUMNS + " FROM lyh_goods" + clause + " ORDER BY lyh_sales DESC LIMIT ? OFFSET ?",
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
    const rows = await pool.query("SELECT " + COLUMNS + " FROM lyh_goods WHERE lyh_id = ? LIMIT 1", [id]);
    return rows[0][0] ? mapRow(rows[0][0]) : null;
}

async function create(data) {
    const id = data.id || "LYH" + Date.now();
    await pool.query(
        "INSERT INTO lyh_goods (lyh_id, lyh_title, lyh_brand, lyh_category_id, lyh_category_name, "
        + "lyh_price, lyh_origin_price, lyh_discount, lyh_sales, lyh_rating, lyh_stock, lyh_image, "
        + "lyh_tags, lyh_sizes, lyh_colors, lyh_params, lyh_desc, lyh_free_ship, lyh_is_on) "
        + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
            id,
            data.title || "",
            data.brand || "",
            data.categoryId || "",
            data.categoryName || "",
            Number(data.price) || 0,
            Number(data.originPrice) || 0,
            data.discount || "",
            Number(data.sales) || 0,
            Number(data.rating) || 0,
            Number(data.stock) || 0,
            data.image || "",
            JSON.stringify(data.tags || []),
            JSON.stringify(data.sizes || []),
            JSON.stringify(data.colors || []),
            JSON.stringify(data.params || {}),
            data.desc || "",
            data.freeShip ? 1 : 0,
            data.on === false ? 0 : 1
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
        "UPDATE lyh_goods SET lyh_title = ?, lyh_brand = ?, lyh_category_id = ?, lyh_category_name = ?, "
        + "lyh_price = ?, lyh_origin_price = ?, lyh_discount = ?, lyh_sales = ?, lyh_rating = ?, "
        + "lyh_stock = ?, lyh_image = ?, lyh_tags = ?, lyh_sizes = ?, lyh_colors = ?, lyh_params = ?, "
        + "lyh_desc = ?, lyh_free_ship = ?, lyh_is_on = ? WHERE lyh_id = ?",
        [
            next.title,
            next.brand,
            next.categoryId,
            next.categoryName,
            Number(next.price) || 0,
            Number(next.originPrice) || 0,
            next.discount,
            Number(next.sales) || 0,
            Number(next.rating) || 0,
            Number(next.stock) || 0,
            next.image,
            JSON.stringify(next.tags || []),
            JSON.stringify(next.sizes || []),
            JSON.stringify(next.colors || []),
            JSON.stringify(next.params || {}),
            next.desc || "",
            next.freeShip ? 1 : 0,
            next.on === false ? 0 : 1,
            id
        ]
    );
    return findById(id);
}

async function remove(id) {
    const result = await pool.query("DELETE FROM lyh_goods WHERE lyh_id = ?", [id]);
    return result[0].affectedRows > 0;
}

module.exports = { list, findById, create, update, remove, mapRow };
