# 唯品会特卖商城（高级网页设计 I · 期末项目）

| 项目信息 | 内容 |
| --- | --- |
| 学号 | 24002120622 |
| 姓名 | 林奕含 |
| 班级 | 商务24006 |
| 选题 | 唯品会（特卖电商） |
| 页面数量 | 12 个页面（要求 ≥ 8） |
| 技术栈 | 前端原生 HTML5 + CSS3 + JavaScript；后端 Node.js + Express（RESTful + MVC）；数据库 MySQL |
| 数据来源 | `/api/` 接口（Express + MySQL），数据库未配置时自动降级 `frontend/mock/*.json` |
| 扩展能力 | 后台三实体 CRUD + token 鉴权、AI 智能客服（OpenAI 兼容接口） |
| 素材来源 | 全部本地自绘 SVG / canvas 绘制，不引用任何网络资源 |

---

## 一、项目介绍

本项目以**唯品会**（特卖电商）为原型，用原生代码从零搭建了一个完整的特卖商城网站，包含
首页、栏目页、商品详情页、购物车、限时特卖、品牌特卖、会员中心、后台管理、登录、注册、帮助中心
与 404 页共 **12 个页面**。

选题与本人此前提交的四级项目《网页元素设计 项目报告》保持一致：项目主题同为唯品会，
**延续报告中网页元素 1（顶部导航栏）、网页元素 2（商品卡片）、网页元素 3（限时特卖：倒计时 + CSS 柱状图）**
的实现，并在此基础上把三个独立元素扩展为完整的多页面站点。

品牌视觉沿用唯品会的主色系：主色 `#f10180`，渐变辅色 `#ff6a00`，价格用主色大字突出、
原价加删除线弱化，导航为深色底白字、悬停加深。

---

## 二、技术架构

### 2.1 整体分层

```
浏览器
   │  http://127.0.0.1:8622
   ▼
后端（backend/，Node.js + Express，RESTful + MVC）
   │  express.static 托管 frontend/；cors 开放跨域
   │  routes → controllers → models → MySQL(lyh_*)
   ▼
前端（frontend/）
   │  12 个 .html + css/ + js/ + images/ + fonts/
   │  LYH.fetchJson() 优先请求 /api/，失败降级 mock/*.json
   ▼
数据层
   MySQL（lyh_vipshop 库，3 张表）  ／  frontend/mock/*.json（兜底）
```

### 2.2 关键设计

1. **接口优先 + 自动降级**
   页面数据统一通过 `LYH.fetchJson()` 获取：在 `http/https` 下请求 `/api/` 接口，
   数据库未配置或接口异常时自动回退到 `frontend/mock/*.json`，
   保证「接口调用」与「离线可演示」两者兼得。

2. **SVG 图标精灵**
   `js/icons.js` 注入一份 `<symbol>` 精灵，页面用
   `<svg class="lyh-icon"><use href="#lyh-i-cart"></use></svg>` 引用图标，
   图标随文字颜色改变颜色，无额外网络请求。

3. **SVG 自绘素材**
   商品图、轮播图、分类图标、二维码、支付图标、Logo 全部为手写 SVG，
   矢量、体积小、可无损缩放，且不含任何文字截图。

4. **购物车本地持久化**
   购物车与收藏使用 `localStorage` 存储，页面之间、刷新之后状态保持一致。

5. **响应式**
   采用 CSS 变量 + Flex 布局，在 1240px / 1024px / 900px / 768px 四个断点下自适应。

### 2.3 目录结构

```
vipshop-lyh/
├── AGENTS.md                 项目规则（结构 / 命名 / 记录 / 前端约定）
├── README.md                 项目说明（本文件）
├── linyihan_prompt.md        提示词记录（追加式）
├── .gitignore
├── frontend/                 前端（原生 HTML/CSS/JS，由 express.static 托管）
│   ├── index.html            首页（一级页面）
│   ├── list.html             栏目首页 / 商品列表（二级页面）
│   ├── detail.html           商品内容页 / 商品详情（三级页面）
│   ├── cart.html             购物车
│   ├── flashsale.html        限时特卖专场
│   ├── brand.html            品牌特卖
│   ├── member.html           会员中心 / 个人设置（我的）
│   ├── admin.html            后台管理
│   ├── login.html            登录
│   ├── register.html         注册
│   ├── help.html             帮助中心（含 AI 智能客服）
│   ├── 404.html              404 页面
│   ├── css/                  linyihan.css（全站唯一入口）+ base / components / pages / mobile
│   ├── js/                   icons / common / mobile / mock-fallback + 每页一个脚本 + ai.js
│   ├── images/               banner / category / goods / payment 全部本地 SVG
│   ├── mock/                 12 个 JSON（接口降级数据）
│   └── fonts/                iconfont 预留目录
└── backend/                  后端（Node.js + Express，RESTful + MVC）
    ├── app.js                入口：cors、express.static(frontend)、/api、端口 8622
    ├── package.json
    ├── .env / .env.example   数据库凭据（.env 不入库）
    ├── config/db.js          MySQL 连接池
    ├── routes/               goodsRoutes / ordersRoutes / membersRoutes / index
    ├── controllers/          goods / orders / members / common / auth
    ├── models/               goods / orders / members
    ├── utils/                respond（统一 JSON）/ jsonStore（兜底数据）
    ├── sql/                  schema.sql（建表）/ init.sql（建表 + 测试数据）
    ├── scripts/init-db.js    建库建表并写入种子数据
    ├── lyh_interface.md      接口文档（26 个接口）
    └── lyh_database.md       数据库文档（含完整可重建 SQL）
```

> 前端页面位于 `frontend/`，后端位于 `backend/`；目录与文件名全部使用英文小写。
> 所有页面只引用 `css/linyihan.css` 一个外部样式文件（内部 `@import` 汇总 4 个样式分片），
> 满足「外部 CSS 文件名为本人姓名全拼」的要求。

### 2.4 手机版（默认）与电脑版切换

站点**默认以手机版呈现**，同一套页面在两种视口下都能正常使用：

| | 手机版（默认） | 电脑版 |
| --- | --- | --- |
| 顶部 | 搜索栏 + 购物车角标（吸顶） | 工具条 + Logo + 搜索 + 导航栏 |
| 导航 | 横向滑动的分类标签 | 完整主导航 + 商品分类下拉 |
| 底部 | 固定 Tab 栏：首页 / 分类 / 特卖 / 购物车 / 我的 | 完整页脚（服务承诺 + 帮助链接 + 二维码） |
| 商品列表 | 两列卡片 | 五列卡片 |
| 详情页 | 通栏大图 + 底部购买栏 | 左右分栏 + 页签内容 |
| 后台管理 | 表格横向滚动、指标卡两列 | 表格完整展示 |

**实现原理**

1. `<head>` 中一段极短的脚本在页面渲染前读取本地记录（`localStorage` 的 `lyh_view`），
   没有手动选择过时默认给 `<html>` 加上 `lyh-app` 类，**不会出现样式闪烁**。
2. `css/mobile.css` 中所有手机版规则都写在 `html.lyh-app` 下，与电脑版样式互不干扰；
   切换到电脑版时只移除该类，原有的 `components.css` / `pages.css` 立即接管。
3. `js/mobile.js` 负责注入底部 Tab 栏（含购物车角标、当前页高亮）与右下角的
   「手机版 / 电脑版」切换按钮，并把用户的选择记住。
4. 页面级差异通过 `<html>` 上的页面标记控制，例如
   `html.lyh-app.lyh-page-detail .lyh-detail-actions`（详情页把购买按钮固定在底部并隐藏 Tab 栏）、
   `html.lyh-app.lyh-page-cart .lyh-view-toggle`（购物车页把切换按钮上移，避开结算栏）。
5. 在电脑上打开时，手机版以 430px 宽的画面居中显示，方便在浏览器里直接演示手机效果；
   用手机访问或把浏览器窗口调窄，则是全屏的手机界面。

---

## 三、安装运行指南

项目为「前端静态页面 + Express 后端」结构，需先安装后端依赖并（可选）初始化数据库。

### 方式一：启动后端服务（推荐）

```bash
# 1. 安装后端依赖（先切换国内镜像）
npm config set registry https://registry.npmmirror.com
cd backend
npm i

# 2. 配置数据库（修改 backend/.env 中的 DB_PASSWORD；不填也能运行，接口自动读 JSON）
#    DB_HOST=127.0.0.1
#    DB_PORT=3306
#    DB_USER=root
#    DB_PASSWORD=你的MySQL密码
#    DB_NAME=lyh_vipshop

# 3. 初始化数据库（建库、建表、写入测试数据）
npm run db:init

# 4. 启动服务（端口 8622）
npm start
```

浏览器访问：`http://127.0.0.1:8622/index.html`

### 方式二：只预览前端（不启动后端）

在没有后端时，页面会自动降级读取 `frontend/mock/*.json`：

```bash
cd frontend
python -m http.server 8080
# 访问 http://127.0.0.1:8080/index.html
```

也可以直接双击 `frontend/index.html`，此时脚本使用 `js/mock-fallback.js` 的本地副本。

### 演示提示

- 登录页演示账号：手机号 `13800006622`，密码 `lyh24002120622`，图形验证码按图片输入，短信验证码为 `8888`。
- 购物车为空时，可先在商品列表或详情页点击「加入购物车」。
- 后台管理入口：`admin.html`，**需先登录**（未登录会自动跳转登录页）；登录后可对商品 / 订单 / 会员三个实体进行搜索、分页与增删改。
- AI 智能客服：帮助中心页面内，未填写 API Key 时使用本地知识库回答；填写后调用大模型。
- 接口自测：`http://127.0.0.1:8622/api/goods`、`http://127.0.0.1:8622/api/health`。

### 演示提示

- 登录页演示账号：手机号 `13800006622`，密码 `lyh24002120622`，图形验证码按图片输入，短信验证码为 `8888`。
- 购物车为空时，可先在商品列表或详情页点击「加入购物车」。
- 后台管理入口：`admin.html`，**需先登录**（未登录会自动跳转登录页）；登录后可对商品 / 订单 / 会员三个实体进行搜索、分页与增删改。
- AI 智能客服：帮助中心页面内，未填写 API Key 时使用本地知识库回答；填写后调用大模型。

---

## 四、页面清单

> 下表中的页面文件均位于 `frontend/` 目录，通过 `http://127.0.0.1:8622/文件名` 访问。

| 序号 | 文件 | 页面类型 | 主要内容 |
| --- | --- | --- | --- |
| 1 | `index.html` | 网站首页（一级） | 轮播图、分类入口、限时特卖、爆款推荐、品牌墙、服务承诺 |
| 2 | `list.html` | 栏目首页（二级） | 分类 / 品牌 / 价格 / 折扣筛选，四种排序，分页 |
| 3 | `detail.html` | 内容页面（三级） | 图集、规格、数量、详情页签、用户评价、热销推荐 |
| 4 | `member.html` | 个人设置（我的） | 我的订单、个人资料、收货地址、优惠券、收藏、账号安全 |
| 5 | `admin.html` | 后台管理（不计入前台 8 页） | 数据看板（指标卡 + 柱状图 + 环形图）、商品 / 订单 / 会员三个实体的增删改查、搜索、分页、token 鉴权 |
| 6 | `cart.html` | 自选 | 购物车勾选、数量增减、删除、结算弹窗 |
| 7 | `flashsale.html` | 自选 | 场次切换、每场倒计时、抢购进度条 |
| 8 | `brand.html` | 自选 | 品牌墙、品牌搜索、点击筛选 |
| 9 | `login.html` | 必选 | 登录、canvas 验证码、短信倒计时、表单校验、token 下发 |
| 10 | `register.html` | 必选 | 注册、手机号唯一性校验、密码强度校验 |
| 11 | `help.html` | 自选 | 帮助分类、购物流程、常见问题折叠面板、AI 智能客服 |
| 12 | `404.html` | 自选 | 错误页 |

---

## 五、JavaScript 效果清单（要求 ≥ 6 个）

| # | 效果 | 所在页面 | 说明 |
| --- | --- | --- | --- |
| 1 | 首页轮播图 | `index.html` | 自动播放、左右切换、圆点导航、悬停暂停 |
| 2 | 限时特卖倒计时 | `index.html` `flashsale.html` | 秒级刷新，结束后自动切换下一场并提示 |
| 3 | 分类 / 品牌 / 价格 / 折扣筛选 | `list.html` | 多条件组合筛选，条件互斥高亮 |
| 4 | 排序与分页 | `list.html` `admin.html` | 综合 / 销量 / 价格 / 折扣排序，分页切换 |
| 5 | 商品图集与规格选择 | `detail.html` | 缩略图切换大图、颜色规格选择、缺货规格拦截 |
| 6 | 数量加减与页签切换 | `detail.html` | 步进器（1–10 件限制）、详情 / 参数 / 评价页签 |
| 7 | 购物车全流程 | `cart.html` | 单选与全选联动、数量增减、删除、清空、金额实时计算、结算弹窗 |
| 8 | 品牌墙筛选 | `brand.html` | 点击品牌卡片筛选商品、关键词搜索品牌、销量排序 |
| 9 | 会员资料表单 | `member.html` | 面板切换、表单回填与保存（localStorage）、邮箱校验、密码强度校验、地址增删与设默认 |
| 10 | 后台可视化 | `admin.html` | 指标卡、7 日销售额柱状图、品类占比环形图（conic-gradient）、弹窗表单增改、删除确认、上下架切换 |
| 11 | canvas 图形验证码 | `login.html` | canvas 随机绘制 4 位验证码，点击刷新，短信验证码 60 秒倒计时 |
| 12 | 搜索联想与回到顶部 | 全站 | 输入关键词实时联想、回车搜索；滚动超过 400px 显示回到顶部 |
| 13 | 手机版 / 电脑版切换 | 全站 | 切换 `<html>` 上的类名启用两套布局，选择写入 localStorage，刷新后保持 |
| 14 | 底部 Tab 栏 | 全站（登录页除外） | 注入首页 / 分类 / 特卖 / 购物车 / 我的五个入口，高亮当前页并同步购物车角标 |
| 15 | 轮播图手势滑动 | `index.html` | 手机端手指左右滑动切换，横向位移超过 40px 且大于纵向位移时生效 |
| 16 | AI 智能客服 | `help.html` | 大模型问答、配置保存（localStorage）、本地知识库降级 |
| 17 | 后台三实体 CRUD | `admin.html` | 商品 / 订单 / 会员的搜索、分页、新增、编辑、删除，数据持久化 |

---

## 六、接口清单（要求 ≥ 5 处）

后端共 **26 个** `/api/` 接口，统一返回 `{ code, msg, data }`（`code = 0` 表示成功），
完整定义见 [backend/lyh_interface.md](backend/lyh_interface.md)：

| 接口 | 方法 | 使用页面 | 数据内容 |
| --- | --- | --- | --- |
| `/api/goods` | GET / POST | 栏目页、品牌页、后台、会员中心 | 商品列表（搜索 + 分页）/ 新增商品 |
| `/api/goods/:id` | GET / PUT / DELETE | 详情页、后台 | 商品详情 / 修改 / 删除 |
| `/api/orders` | GET / POST | 会员中心、后台 | 订单列表 / 新增订单 |
| `/api/orders/:id` | GET / PUT / DELETE | 后台 | 订单详情 / 修改 / 删除 |
| `/api/members` | GET / POST | 后台 | 会员列表 / 新增会员 |
| `/api/members/:id` | GET / PUT / DELETE | 后台 | 会员详情 / 修改 / 删除 |
| `/api/stats` | GET | 后台 | 4 项指标、7 日销售额、品类占比、商品表格 |
| `/api/login` | POST | 登录页 | 校验账号并下发 token |
| `/api/health` | GET | 运维自测 | 服务与数据库状态 |
| `/api/banners` | GET | 首页 | 3 张轮播图与文案 |
| `/api/categories` | GET | 首页、栏目页、后台 | 8 个分类及商品数量 |
| `/api/goods-hot` | GET | 首页、购物车、详情页 | 热卖榜 10 条 |
| `/api/goods-detail` | GET | 详情页 | 商品详情、详情图、规格参数、6 条评价 |
| `/api/flashsale` | GET | 首页、限时特卖页 | 4 个场次与 32 条选品 |
| `/api/brands` | GET | 首页、品牌特卖页 | 12 个品牌与折扣信息 |
| `/api/user` | GET | 会员中心、登录页 | 会员资料、3 个收货地址、3 张优惠券 |
| `/api/help` | GET | 帮助中心 | 6 个帮助分类与 6 条常见问题 |

> 数据库未配置时，查询类接口自动读取 `frontend/mock/*.json`，返回结构保持一致。

---

## 七、命名规范

1. **统一前缀 `lyh`**：CSS 类名 `lyh-`、JS 变量/函数 `lyh`、数据库表/字段 `lyh_`，
   例如 `lyh-topbar`、`lyh-goods-card`、`lyhFetchJson`、`lyh_goods`、`lyh_price`。
   CSS 中**不使用 id 选择器**，避免权重冲突。
2. **命名格式**：组件块用连字符，语义化命名，如 `lyh-detail-pricebox`、`lyh-flash-progress`。
3. **脚本命名**：全局对象 `LYH`，函数与变量沿用姓名缩写 `lyh` 前缀 + 驼峰，如 `lyhFetchJson`、`lyhRenderTable`、
   `lyhState`，含义明确；HTML / CSS 选择器使用姓名拼音前缀，脚本标识符使用 `lyh` 缩写前缀，两者互不影响。
4. **学号姓名标注**：每个页面的 `<title>`、页面顶部 HTML 注释与页脚中都包含
   `学号：24002120622 姓名：林奕含 班级：商务24006 时间：2026-12-04`。
5. **CSS 文件**：全站只引用 `css/linyihan.css` 一个外部样式文件（文件名即姓名全拼），
   内部分片仍按模块拆分，便于维护。

---

## 八、资源说明

- 所有资源均为**本地资源**，不引用任何网络图片、网络字体、CDN 样式或第三方库。
- 商品图、轮播图、分类图标、Logo、二维码、支付图标均为本项目手写 SVG，存放在 `images/` 下；
  图片中不含文字截图（`logo.svg` 中的品牌字为 SVG 矢量文字，不属于截图）。
- 图标使用 SVG `<symbol>` 精灵实现（题目允许「字体图标 / SVG / base64 任一技术」）；
  登录页图形验证码使用 canvas 现场绘制。
- 字体使用系统自带字体（Microsoft YaHei / PingFang SC 等），未引入外部字体文件。

---

## 九、Git 提交规范

提交信息采用 `<type>: <说明>` 格式，类型包括：

- `feat` 新增功能
- `fix` 修复问题
- `style` 样式调整
- `docs` 文档
- `chore` 构建 / 配置类改动

提交历史按真实开发顺序推进：项目初始化 → 素材 → 接口数据 → 样式 → 脚本 → 各页面 → 文档 → 修复。

---

## 十、在线托管与发布

本仓库已在本地完成初始化，并保留了完整的提交历史（分支 `main`）。若要托管到 GitHub 或 Gitee：

```bash
git remote add origin https://github.com/<你的用户名>/vipshop-lyh.git
git push -u origin main
```

推送到 GitHub 后，在仓库 `Settings → Pages` 中选择 `main` 分支的 **`/frontend` 目录**，
即可得到前端在线地址；后端 Express 服务需要单独部署到支持 Node.js 的环境。

> 纯静态托管时没有 `/api/` 服务，页面会自动降级读取 `frontend/mock/*.json`，功能与样式完整。

---

## 十一、AI 工具使用与 LLM 调用说明

### 11.1 开发过程中的 AI 辅助

按课程要求，本项目在开发过程中使用了 AI 工具作为辅助，完整提示词记录见
[linyihan_prompt.md](linyihan_prompt.md)（共 13 条）。具体方式如下：

1. **元素选型与结构建议**：向 AI 描述唯品会页面的视觉特征后，由 AI 推荐三个代表性元素
   （顶部导航栏、商品卡片、限时特卖）并给出 HTML 结构草案，最终选型与结构由本人确认。
2. **样式与脚本补全**：AI 协助生成部分基础样式（Flex 布局、悬停动画、媒体查询）与
   JavaScript 逻辑（倒计时、筛选排序、图表渲染）的初稿，本人逐行核对、修改并调整参数。
3. **问题排查**：图片溢出、文字换行、`fetch` 在 `file://` 下被拦截等问题，
   通过讨论定位原因后，由本人实现「接口优先 + 本地降级」的解决方案。
4. **素材与数据**：商品图、轮播图等 SVG 素材与全部模拟数据均自行设计生成，未使用网络资源。

### 11.2 LLM 功能：AI 智能客服

- **调用目的**：帮助中心接入大模型问答，用户可用自然语言咨询退换货、配送、优惠券、订单等问题。
- **实现方式**：`js/ai.js` 调用 OpenAI 兼容的 `/chat/completions` 接口（默认 DeepSeek，可在页面
  「模型设置」中改为阿里云百炼、火山引擎等任意兼容服务）；系统提示词限定客服角色与回答范围。
- **密钥安全**：API Key 由使用者在本机页面填写，仅保存在浏览器 `localStorage`，不写入源码、不提交仓库。
- **降级方案**：未配置 Key 或请求失败时，自动改用 `mock/help.json` 的常见问题做本地检索回答，
  保证离线、无额度时功能仍可演示。
- **效果**：对话式回答 + 本地知识库兜底，入口位于 [help.html](help.html) 的「AI 智能客服」卡片。

> 所有代码均经过本人阅读与调整，能够说明每一处实现逻辑；AI 仅承担辅助角色。

---

## 十二、浏览器兼容

电脑端：Chrome / Edge 100+、Firefox 100+ 下正常显示。
手机端：iOS Safari 15+、Android Chrome 100+ 下正常显示，底部 Tab 栏适配了
`env(safe-area-inset-bottom)` 安全区。
使用了 `aspect-ratio`、`conic-gradient`、CSS 变量、`<svg><use>` 等现代特性，
IE 浏览器不在兼容范围内。

---

## 十三、页面相似度与原创说明

- **路径选择**：本项目采用「**参考还原 + 自有扩展**」路径——以唯品会官网 / App 的移动端特卖商城
  为参考对象，首页、列表页、详情页的整体信息架构与视觉层级参照原站实现；
  品牌视觉统一为主色 `#f10180`、渐变辅色 `#ff6a00`。
- **参考依据**：参考截图随项目报告一同提交（报告「原型与参考」章节）；
  前期四级项目《网页元素设计》中的顶部导航栏、商品卡片、限时特卖三个元素在本项目中延续并扩展。
- **自有扩展**：不直接照搬，新增购物车全流程、手机版 / 电脑版双布局、后台三实体 CRUD 与
  AI 智能客服等原站未包含或未要求的功能；全部商品图、轮播图、图标为手写 SVG，无文字截图。

## 十四、创新性与实用性

1. **双端自适应方案**：同一套页面通过 `<html>` 类名切换手机版 / 电脑版两套布局，
   选择写入 localStorage，刷新后保持，避免维护两份代码。
2. **接口优先 + 本地降级**：`fetch` 失败时自动切换到 `js/mock-fallback.js` 数据副本，
   直接双击 `index.html` 也能完整演示，解决了 `file://` 同源拦截的常见问题。
3. **纯 CSS 数据可视化**：后台柱状图用 flex 高度归一化、环形图用 `conic-gradient` 实现，
   不依赖 ECharts 等第三方库，数据仍来自统计接口。
4. **AI 客服的可运行设计**：大模型密钥不落源码、仅存本机；无密钥时用本地知识库兜底，
   兼顾真实调用与离线演示。
5. **后台通用 CRUD 控制器**：三个实体共用一套表格 / 分页 / 表单逻辑，字段以配置方式声明，
   新增实体只需增加配置，降低重复代码。
