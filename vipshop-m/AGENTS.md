# AGENTS.md · 唯品会移动端三级项目

姓名：林奕含 | 学号：24002120622
课程：高级网页设计 I · 三级项目（综合性 + 设计性）
主题：VIPshop 唯品会移动端电商网站 · 1:1 还原

## 技术栈（严格约束）

- 前端：原生 HTML5 + CSS3 + 原生 JavaScript (ES6+)
- 后端：Node.js 24 + Express（端口 8226，学号后四位变体）
- 数据：路径 C + 真实 JSON mock 驱动，后端同步提供 JSON 接口
- **禁止**：Vue / React / jQuery / Bootstrap / UI 组件库 / CDN 外链（全部资源本地）
- 允许：Swiper（本地已下载副本）、ECharts（本地）、animate.css（本地）

## 目录结构

```
vipshop-m/
├── frontend/              前端 8 页 + 静态资源
│   ├── index.html         首页（一级）
│   ├── list.html          列表页（二级，URL 传参）
│   ├── detail.html        详情页（三级，URL 传参）
│   ├── login.html         登录
│   ├── register.html      注册
│   ├── profile.html       个人中心
│   ├── search.html        搜索结果
│   ├── cart.html          购物车（自选第 8 页）
│   ├── css/lyh_style.css  全站样式（唯品会主题）
│   └── js/lyh_main.js     共享 JS（tab / 轮播 / 存储 / 校验）
├── backend/               Node.js 后端
│   ├── server.js          Express 入口 + express.static 托管前端
│   ├── routes/lyh_api.js  全部 5+ 接口
│   ├── data/*.json        mock 数据
│   └── package.json
├── data/                  前端直接 fetch 的同源 JSON（可选路径 C）
└── images/                所有图片资源本地
```

## 命名约定（全局强制）

- CSS 类名：`.lyh_xxx_yyy`（例 `.lyh_card_item`、`.lyh_tab_active`）
- HTML id：`id="lyh_xxx"`
- JS 变量/函数：`lyh_xxx`（例 `lyh_currentPage`、`lyh_renderList()`）
- JS 常量：全大写 `LYH_XXX`
- JSON 数据 key：`lyh_` 前缀
- 数据库表：`lyh_` 前缀

## 代码注释

- 每个 HTML 文件头部固定注释块（姓名/学号/时间/模型/功能）
- JS 函数上方必须有 `// lyh_做什么（对象+行为）` 注释
- CSS 关键区块有 `/* lyh_xxx */` 分组注释

## 响应式

- 移动端优先，viewport `width=device-width, initial-scale=1`
- 主容器 375px，Flex 为主，Grid 辅助
- 禁止 float，Flex/Grid 完成全部布局

## 后端接口风格

```json
{ "code": 0, "msg": "ok", "data": {} }
```
RESTful 风格：
- GET  /api/lyh_product/list?page=1&size=10&cid=2
- GET  /api/lyh_product/detail?id=3
- GET  /api/lyh_product/search?kw=连衣裙&page=1
- POST /api/lyh_user/login
- POST /api/lyh_user/register
- GET  /api/lyh_cart/list（需 token）
- POST /api/lyh_cart/add（需 token）

## LLM 调用

硅基流动 SiliconFlow deepseek-v4.1-flash：登录后可在详情页/评论页调用情感分析。
API Key 仅存 backend/.env，禁止前端直连。
