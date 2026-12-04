# 接口文档 · 唯品会特卖商城

> 学号：24002120622　姓名：林奕含　班级：商务24006　时间：2026-12-04
> 后端路径：**路径 C（本地 JSON + fetch 模拟）**
> 所有接口统一响应结构：`{ "code": 200, "message": "success", "data": ... }`；未登录返回 `{ "code": 401, "message": "未登录", "data": null }`。

## 一、接口总览

| # | 接口 | 方法 | 路径 | 说明 |
|---|------|------|------|------|
| 1 | 首页轮播 | GET | `mock/banners.json` | 首页轮播图 3 条 |
| 2 | 分类列表 | GET | `mock/categories.json` | 8 个商品分类 |
| 3 | 商品列表 | GET | `mock/goods.json?page=1&size=12&cate=woman&keyword=大衣&sort=price` | 分页 + 筛选 + 排序 + 搜索 |
| 4 | 商品详情 | GET | `mock/goods-detail.json?id=VIP1001` | 按 id 返回单条详情 |
| 5 | 热卖榜 | GET | `mock/goods-hot.json` | 首页 / 购物车推荐 |
| 6 | 限时特卖 | GET | `mock/flashsale.json` | 4 个场次与选品 |
| 7 | 品牌特卖 | GET | `mock/brands.json` | 12 个品牌 |
| 8 | 订单列表 | GET | `mock/orders.json` | 会员中心、后台订单 |
| 9 | 会员资料 | GET | `mock/user.json` | 资料、地址、优惠券 |
| 10 | 会员列表 | GET | `mock/members.json` | 后台会员管理 |
| 11 | 看板统计 | GET | `mock/admin-stats.json` | 指标、7 日销售额、品类占比、商品表 |
| 12 | 帮助中心 | GET | `mock/help.json` | 帮助分类与常见问题 |
| 13 | 登录 | POST | `/api/user/login` | 返回 token 与用户信息（前端 mock 实现） |
| 14 | 注册 | POST | `/api/user/register` | 校验手机号唯一性（前端 mock 实现） |
| 15 | 后台列表 | GET | `/api/admin/{entity}?page=1&size=8&keyword=` | 商品 / 订单 / 会员通用列表 |
| 16 | 后台新增 | POST | `/api/admin/{entity}` | 需携带 token |
| 17 | 后台修改 | PUT | `/api/admin/{entity}/{id}` | 需携带 token |
| 18 | 后台删除 | DELETE | `/api/admin/{entity}/{id}` | 需携带 token |
| 19 | AI 客服 | POST | `{API_BASE}/chat/completions` | 大模型问答，OpenAI 兼容协议 |

> 说明：路径 C 下 13–18 由前端 `LYH.auth` 与 `js/admin.js` 模拟实现，行为、参数与响应格式与真实后端保持一致，便于后续替换为路径 A/B。

## 二、接口详情

### 1. 商品列表
- 方法：GET
- 路径：`mock/goods.json`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 12 |
| cate | string | 否 | 分类 id，如 woman / beauty |
| keyword | string | 否 | 商品名 / 品牌关键词 |
| sort | string | 否 | default / sales / price / discount |

- 响应示例：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 52,
    "list": [
      {
        "id": "VIP1001",
        "title": "秋冬新款双面毛呢大衣",
        "brand": "ONLY",
        "categoryId": "woman",
        "categoryName": "女装",
        "price": 399,
        "originPrice": 1299,
        "discount": "3.1折",
        "stock": 120,
        "sales": 2380,
        "rating": 5,
        "image": "images/goods/g-01.svg",
        "tags": ["品牌特卖"]
      }
    ]
  }
}
```

### 2. 商品详情
- 方法：GET
- 路径：`mock/goods-detail.json?id=VIP1001`
- 请求参数：`id`（string，必填，商品 id）
- 响应示例：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "id": "VIP1001",
    "title": "秋冬新款双面毛呢大衣",
    "price": 399,
    "originPrice": 1299,
    "images": ["images/goods/g-01.svg"],
    "thumbs": ["images/goods/g-01.svg"],
    "params": [{ "name": "面料", "value": "羊毛 80%" }],
    "reviews": [{ "user": "林**", "score": 5, "content": "版型很好" }]
  }
}
```

### 3. 登录
- 方法：POST
- 路径：`/api/user/login`（路径 C 为前端模拟）
- 请求体：

```json
{ "phone": "13800006622", "password": "lyh24002120622", "captcha": "A1B2" }
```

- 响应示例：

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "lyh-m9x2k1-a8f3c2",
    "user": { "nickname": "林奕含", "phone": "138****6622", "level": "白银会员" }
  }
}
```

- 失败：`{ "code": 401, "message": "手机号或密码不正确", "data": null }`

### 4. 注册
- 方法：POST
- 路径：`/api/user/register`
- 请求体：`{ "phone": "13900001111", "nickname": "小唯", "password": "abc12345" }`
- 响应：`{ "code": 200, "message": "注册成功", "data": { "phone": "13900001111" } }`
- 手机号已存在：`{ "code": 409, "message": "该手机号已注册", "data": null }`

### 5. 后台通用列表
- 方法：GET
- 路径：`/api/admin/{entity}?page=1&size=8&keyword=`
- `entity` 取值：`goods` / `order` / `member`
- 请求头：`Authorization: Bearer <token>`
- 未登录：`{ "code": 401, "message": "未登录", "data": null }`
- 响应示例：

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "total": 30,
    "page": 1,
    "size": 8,
    "list": [{ "id": "VIP1001", "title": "秋冬新款双面毛呢大衣", "price": 399 }]
  }
}
```

### 6. 后台新增 / 修改 / 删除
- 新增：`POST /api/admin/{entity}`，请求体为实体字段，响应 `{ "code": 200, "message": "新增成功", "data": { ... } }`
- 修改：`PUT /api/admin/{entity}/{id}`，请求体为修改字段，响应 `{ "code": 200, "message": "更新成功", "data": { ... } }`
- 删除：`DELETE /api/admin/{entity}/{id}`，响应 `{ "code": 200, "message": "删除成功", "data": null }`
- 三者均需 `Authorization: Bearer <token>`，无 token 返回 401，前端统一跳转 `login.html`。

### 7. AI 智能客服
- 方法：POST
- 路径：`{API_BASE}/chat/completions`（OpenAI 兼容，默认 `https://api.deepseek.com/v1`）
- 请求头：`Content-Type: application/json`、`Authorization: Bearer <API_KEY>`
- 请求体：

```json
{
  "model": "deepseek-chat",
  "messages": [
    { "role": "system", "content": "你是唯品会特卖商城的在线客服……" },
    { "role": "user", "content": "怎么退货？" }
  ],
  "temperature": 0.3,
  "max_tokens": 300
}
```

- 响应示例：

```json
{
  "choices": [
    { "message": { "role": "assistant", "content": "签收后 7 天内可在会员中心申请无理由退换……" } }
  ]
}
```

- 说明：API Key 由用户在页面「模型设置」中填写，仅保存于浏览器 localStorage；未配置或请求失败时自动降级为 `mock/help.json` 本地知识库检索，保证离线可运行。

## 三、统一错误码

| code | 含义 |
|------|------|
| 200 | 成功 |
| 401 | 未登录 / token 失效 |
| 409 | 数据冲突（如手机号已注册） |
| 500 | 服务异常 |
