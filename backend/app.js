/**
 * 唯品会特卖商城 · 后端入口
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 提供 /api/ 接口，并托管 frontend/ 静态资源；端口固定 8622（学号后三位 622）。
 */
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const app = express();
const PORT = Number(process.env.PORT) || 8622;

app.use(cors());
app.use(express.json());
app.use(function (req, res, next) {
    console.log("[" + new Date().toISOString() + "] " + req.method + " " + req.originalUrl);
    next();
});

app.use("/api", require("./routes"));

/* 静态资源：托管 frontend/ 目录，页面可直接访问 http://127.0.0.1:8622/index.html */
app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use(function (req, res) {
    if (req.path.indexOf("/api/") === 0) {
        return res.status(404).json({ code: 404, msg: "接口不存在", data: null });
    }
    res.status(404).sendFile(path.join(__dirname, "..", "frontend", "404.html"));
});

app.use(function (err, req, res, next) {
    console.error("[error]", err);
    res.status(500).json({ code: 500, msg: "服务器内部错误", data: null });
});

app.listen(PORT, async function () {
    console.log("服务已启动：http://127.0.0.1:" + PORT + "/index.html");
    console.log("接口地址：http://127.0.0.1:" + PORT + "/api/goods");
    await db.ping();
});
