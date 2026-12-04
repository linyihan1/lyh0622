/**
 * 接口总路由（统一 /api/ 前缀）
 * 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 */
const router = require("express").Router();
const db = require("../config/db");
const common = require("../controllers/commonController");
const auth = require("../controllers/authController");

router.use("/goods", require("./goodsRoutes"));
router.use("/orders", require("./ordersRoutes"));
router.use("/members", require("./membersRoutes"));

router.get("/stats", common.stats);

["banners", "categories", "goods-hot", "goods-detail", "flashsale", "brands", "user", "help"]
    .forEach(function (name) {
        router.get("/" + name, common.resource(name));
    });

router.post("/login", auth.login);

router.get("/health", function (req, res) {
    res.json({
        code: 0,
        msg: "ok",
        data: { db: db.isReady(), time: new Date().toISOString() }
    });
});

module.exports = router;
