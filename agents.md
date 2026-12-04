# agents.md · 唯品会特卖商城项目规则

> 学号：24002120622　姓名：林奕含　班级：商务24006
> 本文件用于约定本项目的命名、目录、代码风格与协作方式，后续所有修改都必须遵守。

## 一、命名约定

### 1. CSS 类名与 id
- 所有布局选择器使用 **class**，禁止使用 id 作为样式选择器（避免权重冲突）。
- 统一以姓名拼音前缀 `lin_yihan-` 开头，格式：`lin_yihan-模块-元素-状态`。
  - 示例：`lin_yihan-goods-card`、`lin_yihan-detail-pricebox`、`lin_yihan-faq-on`
- 状态类统一用 `-on` / `-off` / `-show` / `-disabled` 后缀。
- 页面级标记类：`lin_yihan-page-<页面名>`，挂在 `<html>` 上。

### 2. JavaScript
- 全局只暴露一个对象 `LYH`，其余代码全部包裹在 IIFE 内，并启用 `"use strict"`。
- 函数、变量统一使用 `lyh` + 驼峰：`lyhRenderTable`、`lyhPageSize`、`lyhFetchJson`。
- 事件处理函数以 `lyhInit` 开头：`lyhInitMenu`、`lyhInitGoodsBox`。
- 常量使用 `lyh` + 语义名：`lyhApiBase`、`lyhTokenKey`。
- 自定义数据属性统一 `data-lin_yihan-*`，例如 `data-lin_yihan-page`、`data-lin_yihan-kind`。

### 3. 数据与文件
- mock 数据文件名使用英文小写 + 连字符：`goods-detail.json`、`admin-stats.json`。
- 本地存储 key 统一 `lyh_` 前缀 + 版本号：`lyh_cart_v1`、`lyh_token_v1`、`lyh_ai_cfg_v1`。
- 所有目录、文件名只使用英文小写，禁止中文文件名（提交物文档除外，见课程要求）。

## 二、目录约定

```
vipshop-lyh/
├── *.html              # 前台页面（admin.html 为后台，不计入前台 8 页）
├── css/linyihan.css    # 全站唯一 CSS 入口（@import 汇总 4 个分片）
├── js/                 # common.js 公共能力 + 每页一个脚本
├── images/             # 全部本地 SVG 素材，按 banner/category/goods/payment 分类
├── mock/               # 路径 C 的 JSON 接口数据
└── docs/               # 提交物文档（提示词记录、接口文档、数据库文档）
```

- 新增页面：`<name>.html` + `js/<name>.js`，并复用公共页头页脚结构。
- 新增样式：优先改 `css/pages.css` / `css/components.css`，页面不写内联样式。
- 新增图片：只允许本地文件，按用途放入 `images/` 子目录，禁止 CDN 与网络字体。

## 三、代码风格

- HTML：4 空格缩进，标签小写，属性双引号，每页 `<head>` 必须包含 viewport。
- CSS：`@charset "utf-8";` 开头，属性按「布局 → 盒模型 → 文字 → 装饰」顺序书写。
- JavaScript：ES5/ES6 语法，使用 `var` / `function` 保持兼容；缩进 4 空格；分号结尾。
- 所有文件头部注释必须包含：`学号`、`姓名`、`班级`、`时间`、`说明`。
- 数据渲染统一走 `LYH.fetchJson()`，响应结构固定为 `{ code, message, data }`。

## 四、接口与鉴权约定

- 路径 C：`mock/*.json` 视为 GET 接口，统一返回 `{ code, message, data }`。
- 登录成功后写入 token（`lyh_token_v1`）；后台页面启动时调用 `LYH.auth.requireLogin()`。
- 受保护操作统一走 `LYH.auth.secureApi()`，无 token 时返回 `401 未登录` 并跳转登录页。
- 后台三个实体（商品 / 订单 / 会员）均需支持：列表、搜索、分页、新增、编辑、删除。

## 五、Git 提交约定

- 提交信息格式：`<type>: <说明>`，type ∈ `feat` / `fix` / `style` / `docs` / `chore`。
- 一个功能一次提交，禁止一次性 push 全部代码。
- 不提交 `node_modules/`、`*.env`、编辑器配置与临时文件。
