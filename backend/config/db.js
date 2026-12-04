/**
 * 数据库连接（MySQL 连接池）
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：连接参数全部来自 backend/.env，代码中不出现任何数据库凭据。
 */
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    allowPublicKeyRetrieval: true,
    database: process.env.DB_NAME || "lyh_vipshop",
    waitForConnections: true,
    connectionLimit: 10,
    charset: "utf8mb4",
    dateStrings: true
});

let ready = false;

/** 探测数据库是否可用；不可用时接口自动改用 frontend/mock 的 JSON 数据 */
async function ping() {
    try {
        await pool.query("SELECT 1");
        ready = true;
        console.log("[db] MySQL 连接成功：" + (process.env.DB_NAME || "lyh_vipshop"));
    } catch (err) {
        ready = false;
        console.error("[db] MySQL 连接失败，接口将使用 JSON 数据兜底：" + err.message);
    }
    return ready;
}

module.exports = {
    pool,
    ping,
    isReady: function () {
        return ready;
    }
};
