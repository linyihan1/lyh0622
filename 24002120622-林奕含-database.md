# 数据库（JSON 结构）文档 · 唯品会特卖商城

> 学号：24002120622　姓名：林奕含　班级：商务24006　时间：2026-12-04
> 后端路径：**路径 C（本地 JSON + fetch 模拟）**
> 数据目录：`mock/`，每个文件对应一组数据表；所有文件均为 UTF-8 编码，统一外层结构 `{ code, message, data }`。

## 一、实体关系

```
categories（分类 1）──< goods（商品 N）
goods（商品 1）──< orders.goods（订单明细 N）
members（会员 1）──< orders（订单 N）
goods（商品 1）──< goods-detail.comments（评价 N）
users（当前登录用户 1）──< addresses / couponList
```

主键约定：`categories.id`、`goods.id`、`orders.id`、`members.id` 均为字符串主键；分类与商品通过 `goods.categoryId` 关联。

## 二、核心表结构

### 1. goods（商品表）· `mock/goods.json`

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| id | string | 主键，商品编号 | VIP1001 |
| title | string | 商品名称 | 秋冬新款双面毛呢大衣 |
| brand | string | 品牌 | CORALINE |
| categoryId | string | 外键 → categories.id | woman |
| categoryName | string | 分类名称（冗余便于展示） | 女装 |
| price | number | 特卖价（元） | 199 |
| originPrice | number | 原价（元） | 623 |
| discount | string | 折扣文案 | 3.2折 |
| sales | number | 销量 | 1577 |
| rating | number | 评分（0–5） | 4.7 |
| stock | number | 库存 | 113 |
| tags | array | 标签 | ["品牌特卖"] |
| image | string | 主图（本地相对路径） | images/goods/g-01.svg |
| sizes / colors | array | 规格与颜色 | ["S","M"] |
| params | object | 参数键值对 | {"面料":"羊毛"} |
| desc | string | 商品描述 | …… |
| freeShip | boolean | 是否包邮 | true |

测试数据：`data.total = 52`，`data.list` 共 **52 条**，覆盖 8 个分类。

### 2. orders（订单表）· `mock/orders.json`

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| id | string | 主键，订单号 | SO20261101001 |
| status | string | 订单状态 | 待发货 |
| time | string | 下单时间 | 2026-11-01 10:20 |
| goods | array | 订单明细（商品快照） | [{ id, title, price, num }] |
| total | number | 订单金额（元） | 458 |

测试数据：**5 条**，覆盖待付款 / 待发货 / 待收货 / 已完成。

### 3. members（会员表）· `mock/members.json`

| 字段 | 类型 | 说明 | 示例 |
|------|------|------|------|
| id | string | 主键，会员编号 | M1001 |
| nickname | string | 昵称 | 林奕含 |
| phone | string | 手机号（脱敏） | 138****6622 |
| level | string | 会员等级 | 白银会员 |
| points | number | 积分 | 2860 |
| orders | number | 累计订单数 | 12 |
| amount | number | 累计消费（元） | 5680 |
| joinDate | string | 注册日期 | 2025-09-01 |
| status | string | 账号状态 | 正常 |

测试数据：**8 条**，含正常 / 禁用两种状态。

### 4. categories（分类表）· `mock/categories.json`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 主键，分类 id（woman / man / beauty / shoes / baby / home / digital / food） |
| name | string | 分类名称 |
| icon | string | 图标 symbol 名 |
| count | number | 该分类商品数量 |

测试数据：**8 条**。

### 5. comments（评价表）· `mock/goods-detail.json → data.comments`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 主键 |
| user | string | 用户昵称（脱敏） |
| avatar | string | 头像路径 |
| star | number | 星级 1–5 |
| spec | string | 购买规格 |
| text | string | 评价内容 |
| tags | array | 评价标签 |
| time | string | 评价时间 |

测试数据：**6 条**，`commentTotal = 1286`。

### 6. users（会员资料）· `mock/user.json`

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 主键 |
| nickname / phone / email | string | 基本信息 |
| level / points | string / number | 等级与积分 |
| addresses | array | 收货地址（3 条，含 isDefault 默认标记） |
| couponList | array | 优惠券（3 张，含 amount / limit / scope / expire） |
| notify | object | 消息通知开关 |

测试数据：地址 **3 条**、优惠券 **3 张**。

## 三、辅助数据表

| 文件 | 结构 | 测试数据 |
|------|------|----------|
| `mock/banners.json` | data 为数组，字段 id/image/tag/title/desc/link | 3 条 |
| `mock/brands.json` | data 为数组，字段 id/name/cn/discount/hot/desc | 12 条 |
| `mock/goods-hot.json` | data 为数组，字段同 goods | 10 条 |
| `mock/flashsale.json` | data.sessions（4 条）+ data.goods（29 条） | 4 场次 / 29 商品 |
| `mock/admin-stats.json` | data.kpi（4 条）、weekSales（7 条）、categoryShare（5 条）、table（12 条） | 12 条商品快照 |
| `mock/help.json` | data.cates（6 条）+ data.faq（6 条） | 6 分类 / 6 问 |

## 四、后端管理数据持久化

后台三个实体在浏览器端通过 `localStorage` 持久化，键名如下：

| 实体 | localStorage key | 说明 |
|------|------------------|------|
| 商品 | `lyh_admin_goods_v1` | 首次加载取接口数据，之后以本地数据为准 |
| 订单 | `lyh_admin_order_v1` | 支持新增 / 编辑 / 删除 / 搜索 / 分页 |
| 会员 | `lyh_admin_member_v1` | 支持新增 / 编辑 / 删除 / 搜索 / 分页 |

清除浏览器 localStorage 后刷新页面，即恢复为 `mock/*.json` 初始测试数据。

## 五、重建步骤（路径 C）

1. 新建 `mock/` 目录；
2. 按上表创建 `categories.json`、`goods.json`、`orders.json`、`members.json`、`help.json` 等文件；
3. 每个文件写入统一外层结构：

```json
{ "code": 200, "message": "success", "data": { } }
```

4. 按「分类 → 商品 → 订单 → 会员」顺序录入测试数据（先建分类，商品才能引用 categoryId）；
5. 浏览器打开 `list.html`、`detail.html`、`admin.html` 验证数据可正常渲染。

> 若迁移到路径 A（Node.js + MySQL / SQLite），可将上述字段直接映射为同名数据表，主键与外键关系保持不变，接口文档中的响应结构可直接复用。
