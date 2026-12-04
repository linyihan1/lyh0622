-- 唯品会特卖商城 · 数据库结构
-- 姓名：林奕含 | 学号：24002120622 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
-- 说明：表名与字段名统一 lyh_ 前缀，字符集 utf8mb4

CREATE DATABASE IF NOT EXISTS `lyh_vipshop` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `lyh_vipshop`;

DROP TABLE IF EXISTS `lyh_goods`;
DROP TABLE IF EXISTS `lyh_orders`;
DROP TABLE IF EXISTS `lyh_members`;

CREATE TABLE `lyh_goods` (
  `lyh_id` VARCHAR(32) NOT NULL COMMENT '商品编号',
  `lyh_title` VARCHAR(191) NOT NULL COMMENT '商品标题',
  `lyh_brand` VARCHAR(64) DEFAULT '' COMMENT '品牌',
  `lyh_category_id` VARCHAR(32) DEFAULT '' COMMENT '分类编号',
  `lyh_category_name` VARCHAR(64) DEFAULT '' COMMENT '分类名称',
  `lyh_price` DECIMAL(10,2) DEFAULT 0.00 COMMENT '售价',
  `lyh_origin_price` DECIMAL(10,2) DEFAULT 0.00 COMMENT '原价',
  `lyh_discount` VARCHAR(16) DEFAULT '' COMMENT '折扣文案',
  `lyh_sales` INT DEFAULT 0 COMMENT '销量',
  `lyh_rating` DECIMAL(3,1) DEFAULT 0.0 COMMENT '评分',
  `lyh_stock` INT DEFAULT 0 COMMENT '库存',
  `lyh_image` VARCHAR(191) DEFAULT '' COMMENT '商品图路径',
  `lyh_tags` JSON COMMENT '标签数组',
  `lyh_sizes` JSON COMMENT '尺码数组',
  `lyh_colors` JSON COMMENT '颜色数组',
  `lyh_params` JSON COMMENT '参数键值对',
  `lyh_desc` TEXT COMMENT '商品描述',
  `lyh_free_ship` TINYINT(1) DEFAULT 0 COMMENT '是否包邮',
  `lyh_is_on` TINYINT(1) DEFAULT 1 COMMENT '是否上架',
  `lyh_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lyh_id`),
  KEY `idx_goods_category` (`lyh_category_id`),
  KEY `idx_goods_sales` (`lyh_sales`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='商品表';

CREATE TABLE `lyh_orders` (
  `lyh_id` VARCHAR(32) NOT NULL COMMENT '订单编号',
  `lyh_time` DATETIME NOT NULL COMMENT '下单时间',
  `lyh_total` DECIMAL(10,2) DEFAULT 0.00 COMMENT '订单金额',
  `lyh_count` INT DEFAULT 0 COMMENT '商品件数',
  `lyh_status` VARCHAR(16) DEFAULT '待付款' COMMENT '订单状态',
  `lyh_goods_json` JSON COMMENT '商品明细',
  `lyh_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lyh_id`),
  KEY `idx_orders_status` (`lyh_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

CREATE TABLE `lyh_members` (
  `lyh_id` VARCHAR(32) NOT NULL COMMENT '会员编号',
  `lyh_nickname` VARCHAR(64) NOT NULL COMMENT '昵称',
  `lyh_phone` VARCHAR(20) DEFAULT '' COMMENT '手机号',
  `lyh_level` VARCHAR(16) DEFAULT '普通会员' COMMENT '会员等级',
  `lyh_points` INT DEFAULT 0 COMMENT '积分',
  `lyh_orders` INT DEFAULT 0 COMMENT '累计订单数',
  `lyh_amount` DECIMAL(10,2) DEFAULT 0.00 COMMENT '累计消费金额',
  `lyh_join_date` DATE DEFAULT NULL COMMENT '注册日期',
  `lyh_status` VARCHAR(16) DEFAULT '正常' COMMENT '账号状态',
  `lyh_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lyh_id`),
  KEY `idx_members_level` (`lyh_level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='会员表';
