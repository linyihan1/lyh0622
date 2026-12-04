/**
 * 数据库初始化脚本
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 用法：先在 backend/.env 填写 DB_PASSWORD，再执行 npm run db:init
 * 作用：1) 生成 backend/sql/init.sql（含建表与全部测试数据）
 *       2) 连接 MySQL 执行该 SQL，创建数据库 lyh_vipshop 与三张表
 */
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mysql = require("mysql2/promise");
const store = require("../utils/jsonStore");

const SQL_DIR = path.join(__dirname, "..", "sql");

function text(value) {
    return "'" + String(value === undefined || value === null ? "" : value)
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "''") + "'";
}

function num(value) {
    const n = Number(value);
    return Number.isFinite(n) ? String(n) : "0";
}

function json(value) {
    return value === undefined || value === null ? "NULL" : text(JSON.stringify(value));
}

function buildGoods() {
    return store.data("goods.json").list.map(function (item) {
        return "INSERT INTO `lyh_goods` (`lyh_id`, `lyh_title`, `lyh_brand`, `lyh_category_id`, "
            + "`lyh_category_name`, `lyh_price`, `lyh_origin_price`, `lyh_discount`, `lyh_sales`, "
            + "`lyh_rating`, `lyh_stock`, `lyh_image`, `lyh_tags`, `lyh_sizes`, `lyh_colors`, "
            + "`lyh_params`, `lyh_desc`, `lyh_free_ship`, `lyh_is_on`) VALUES ("
            + [text(item.id), text(item.title), text(item.brand), text(item.categoryId),
                text(item.categoryName), num(item.price), num(item.originPrice), text(item.discount),
                num(item.sales), num(item.rating), num(item.stock), text(item.image),
                json(item.tags), json(item.sizes), json(item.colors), json(item.params),
                text(item.desc || ""), item.freeShip ? "1" : "0", "1"].join(", ")
            + ");";
    }).join("\n");
}

function buildOrders() {
    const base = store.data("orders.json");
    const goodsPool = store.data("goods.json").list;
    const list = base.slice();

    /* 原数据 5 笔，补充 3 笔到 8 笔，满足「每表至少 8 条测试数据」 */
    const extra = [
        { id: "LYH20261125011", status: "待付款", time: "2026-11-25 09:40", index: [4], num: 1 },
        { id: "LYH20261118023", status: "待收货", time: "2026-11-18 16:22", index: [6, 9], num: 1 },
        { id: "LYH20261106035", status: "已完成", time: "2026-11-06 21:08", index: [11], num: 2 }
    ];

    extra.forEach(function (item) {
        const goods = item.index.map(function (idx) {
            const origin = goodsPool[idx % goodsPool.length];
            return Object.assign({}, origin, { num: item.num });
        });
        const total = goods.reduce(function (sum, g) {
            return sum + g.price * g.num;
        }, 0);
        list.push({ id: item.id, status: item.status, time: item.time, goods: goods, total: total });
    });

    return list.map(function (item) {
        const count = item.goods.reduce(function (sum, g) {
            return sum + (Number(g.num) || 1);
        }, 0);
        return "INSERT INTO `lyh_orders` (`lyh_id`, `lyh_time`, `lyh_total`, `lyh_count`, "
            + "`lyh_status`, `lyh_goods_json`) VALUES ("
            + [text(item.id), text(item.time), num(item.total), num(count),
                text(item.status), json(item.goods)].join(", ")
            + ");";
    }).join("\n");
}

function buildMembers() {
    return store.data("members.json").map(function (item) {
        return "INSERT INTO `lyh_members` (`lyh_id`, `lyh_nickname`, `lyh_phone`, `lyh_level`, "
            + "`lyh_points`, `lyh_orders`, `lyh_amount`, `lyh_join_date`, `lyh_status`) VALUES ("
            + [text(item.id), text(item.nickname), text(item.phone), text(item.level),
                num(item.points), num(item.orders), num(item.amount),
                text(item.joinDate), text(item.status)].join(", ")
            + ");";
    }).join("\n");
}

async function main() {
    const ddl = fs.readFileSync(path.join(SQL_DIR, "schema.sql"), "utf8");
    const sql = [
        ddl,
        "",
        "-- ===== 测试数据（商品 52 条 / 订单 8 条 / 会员 8 条） =====",
        buildGoods(),
        "",
        buildOrders(),
        "",
        buildMembers(),
        ""
    ].join("\n");

    const initFile = path.join(SQL_DIR, "init.sql");
    fs.writeFileSync(initFile, sql, "utf8");
    console.log("[db:init] 已生成 " + initFile);

    const conn = await mysql.createConnection({
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASSWORD || "",
        allowPublicKeyRetrieval: true,
        multipleStatements: true
    });

    await conn.query(sql);
    const dbName = process.env.DB_NAME || "lyh_vipshop";
    const counts = {};
    for (const table of ["lyh_goods", "lyh_orders", "lyh_members"]) {
        const rows = await conn.query("SELECT COUNT(*) AS total FROM `" + dbName + "`.`" + table + "`");
        counts[table] = rows[0][0].total;
    }
    await conn.end();
    console.log("[db:init] 初始化完成：", counts);
}

main().catch(function (err) {
    console.error("[db:init] 失败：" + err.message);
    console.error("[db:init] 请检查 backend/.env 中的 DB_USER / DB_PASSWORD 是否正确，MySQL 服务是否已启动。");
    process.exit(1);
});
