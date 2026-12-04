# 接口文档 · 唯品会特卖商城

> 姓名：林奕含　|　学号：24002120622　|　时间：2026-12-04　|　大模型：DeepSeek-V4.1-Flash

- 服务地址：`http://127.0.0.1:8622`
- 所有接口以 `/api/` 为前缀，返回统一 JSON：`{ "code": 0, "msg": "提示信息", "data": {...} }`
- `code = 0` 表示成功，非 0 表示失败；数据库未配置时查询类接口自动降级读取 `frontend/mock/*.json`

## 一、接口总览

| # | 接口路径 | 方法 | 说明 | 修改时间 |
| --- | --- | --- | --- | --- |
| 1 | /api/health | GET | 服务与数据库健康检查 | 2026-12-04 |
| 2 | /api/login | POST | 登录并下发 token | 2026-12-04 |
| 3 | /api/goods | GET | 商品列表（搜索 + 分页） | 2026-12-04 |
| 4 | /api/goods/:id | GET | 商品详情 | 2026-12-04 |
| 5 | /api/goods | POST | 新增商品 | 2026-12-04 |
| 6 | /api/goods/:id | PUT | 修改商品 | 2026-12-04 |
| 7 | /api/goods/:id | DELETE | 删除商品 | 2026-12-04 |
| 8 | /api/orders | GET | 订单列表（搜索 + 分页） | 2026-12-04 |
| 9 | /api/orders/:id | GET | 订单详情 | 2026-12-04 |
| 10 | /api/orders | POST | 新增订单 | 2026-12-04 |
| 11 | /api/orders/:id | PUT | 修改订单 | 2026-12-04 |
| 12 | /api/orders/:id | DELETE | 删除订单 | 2026-12-04 |
| 13 | /api/members | GET | 会员列表（搜索 + 分页） | 2026-12-04 |
| 14 | /api/members/:id | GET | 会员详情 | 2026-12-04 |
| 15 | /api/members | POST | 新增会员 | 2026-12-04 |
| 16 | /api/members/:id | PUT | 修改会员 | 2026-12-04 |
| 17 | /api/members/:id | DELETE | 删除会员 | 2026-12-04 |
| 18 | /api/stats | GET | 后台看板指标与图表 | 2026-12-04 |
| 19 | /api/banners | GET | 首页轮播 | 2026-12-04 |
| 20 | /api/categories | GET | 商品分类 | 2026-12-04 |
| 21 | /api/goods-hot | GET | 热卖榜 | 2026-12-04 |
| 22 | /api/goods-detail | GET | 商品详情页数据 | 2026-12-04 |
| 23 | /api/flashsale | GET | 限时特卖场次 | 2026-12-04 |
| 24 | /api/brands | GET | 品牌特卖 | 2026-12-04 |
| 25 | /api/user | GET | 会员资料、地址、优惠券 | 2026-12-04 |
| 26 | /api/help | GET | 帮助分类与常见问题 | 2026-12-04 |

## 二、关键接口详情

### 1. 健康检查
`GET /api/health`

响应示例：
```json
{ "code": 0, "msg": "ok", "data": { "db": true, "time": "2026-12-04T06:00:00.000Z" } }
```

### 2. 登录
`POST /api/login`

请求参数：
```json
{ "phone": "13800006622", "password": "lyh24002120622" }
```

响应示例：
```json
{ "code": 0, "msg": "登录成功", "data": { "token": "lyh-m0x2ab-9k3f2a1c", "nickname": "林奕含" } }
```

失败示例：`{ "code": 1, "msg": "手机号或密码不正确", "data": null }`

### 3. 商品列表
`GET /api/goods?keyword=大衣&category=woman&page=1&pageSize=20`

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| keyword | 否 | 按标题 / 品牌模糊搜索 |
| category | 否 | 分类编号，`all` 表示全部 |
| page | 否 | 页码，默认 1 |
| pageSize | 否 | 每页条数，默认 20，最大 100 |

响应示例：
```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "total": 52,
    "page": 1,
    "pageSize": 20,
    "list": [
      { "id": "VIP1001", "title": "毛呢大衣", "brand": "CORALINE", "price": 199, "sales": 1577 }
    ]
  }
}
```

### 4. 新增商品
`POST /api/goods`

```json
{
  "id": "VIP9001",
  "title": "春季新款风衣",
  "brand": "CORALINE",
  "categoryId": "woman",
  "categoryName": "女装",
  "price": 299,
  "originPrice": 799,
  "discount": "3.7折",
  "sales": 0,
  "rating": 5,
  "stock": 100,
  "image": "images/goods/g-01.svg",
  "tags": ["新品"],
  "sizes": ["S", "M", "L"],
  "colors": ["米白"],
  "params": { "品牌": "CORALINE" },
  "desc": "春季新款",
  "freeShip": true,
  "on": true
}
```

响应：`{ "code": 0, "msg": "商品新增成功", "data": { ...新增后的商品... } }`

### 5. 修改 / 删除
- `PUT /api/goods/:id`：请求体同新增（字段可选），返回修改后的记录
- `DELETE /api/goods/:id`：成功时 `data` 为 `null`
- 记录不存在返回 `{ "code": 404, "msg": "商品不存在", "data": null }`
- 数据库未配置时写操作返回 `{ "code": 503, "msg": "数据库未配置，暂不能新增商品", "data": null }`

### 6. 订单列表
`GET /api/orders?keyword=&page=1&pageSize=20`

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "total": 8,
    "page": 1,
    "pageSize": 20,
    "list": [
      { "id": "LYH20260912001", "time": "2026-09-12 20:14", "total": 317, "count": 3, "status": "待付款", "goods": [] }
    ]
  }
}
```

### 7. 会员列表
`GET /api/members?keyword=&page=1&pageSize=20`

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "total": 8,
    "page": 1,
    "pageSize": 20,
    "list": [
      { "id": "VIP24001", "nickname": "林奕含", "phone": "138****6622", "level": "白银会员", "points": 2860, "orders": 26, "amount": 8620, "status": "正常" }
    ]
  }
}
```

### 8. 后台看板
`GET /api/stats`

`data` 内含 `kpi`（4 项指标）、`weekSales`（7 日销售额）、`categoryShare`（品类占比）、
`table`（商品表格），结构见 `frontend/mock/admin-stats.json`。

## 三、变更记录

- 2026-12-04 首次创建：新增 26 个接口（商品 / 订单 / 会员 CRUD、登录、看板与 8 个只读数据接口）。
