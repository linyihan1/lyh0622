/**
 * JSON 数据读取（数据库不可用时的兜底数据源）
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * 说明：直接读取 frontend/mock 下的数据文件，保证未配置 MySQL 时站点依然可用。
 */
const fs = require("fs");
const path = require("path");

const MOCK_DIR = path.join(__dirname, "..", "..", "frontend", "mock");

function read(name) {
    const file = path.join(MOCK_DIR, name);
    return JSON.parse(fs.readFileSync(file, "utf8"));
}

function data(name) {
    return read(name).data;
}

module.exports = { read, data };
