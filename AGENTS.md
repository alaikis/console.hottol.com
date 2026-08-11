# HOTTOL 前端开发本地规范（AGENTS.md）

> 本文档固化本仓库的技术栈、业务功能、实现方式与编码习惯，作为本地 AI 代理与开发者的强制参考。
> 每次开始编写代码前先阅读本文件；编码风格与本文件冲突时，以本文件为准。

## 1. 项目定位

本项目 **`iam.hottol.com`（HOTTOL / 河图洛书）** 是云平台**管理控制台前端（IAM 门户）**，
为多租户 SaaS 平台提供统一登录（SSO）、服务导航、以及各类云服务的管理界面。

- 工作目录：`E:\workspace\web.hottol.com`
- **关联后端项目：`E:\workspace\apigate.hottol.com`**（Beego v2 + Go 的单体 API 网关/平台后端，简称 apigate）
- 前端通过 HTTP 调用后端 API；新增页面/功能时需前后端路径对应（见第 6 节）。

## 2. 技术栈（Tech Stack）

| 分类 | 选型 | 备注 |
|------|------|------|
| 框架 | **React 19.1**（JSX 自动运行时） | 类组件为主（见编码习惯） |
| UI 库 | **Ant Design (antd) 5.23** | 全量 `import * as UI from 'antd'` |
| 布局 | `@ant-design/pro-layout` | `PageHeader` |
| 图标 | `@ant-design/icons` + `@fortawesome/react-fontawesome` | 侧栏/头部菜单用 FontAwesome |
| 构建 | **Webpack 5**（CRA eject）、Babel、PostCSS | 配置位于 `config/` |
| 包管理 | **pnpm**（另有 bun/npm/yarn 锁文件，新增依赖优先走 pnpm） | registry 指向 npmmirror |
| HTTP | **Axios 1.7.9** | 单实例 + 拦截器 |
| 路由 | **react-router-dom 7**（`createBrowserRouter` + `RouterProvider`） | 兼容遗留 `BrowserRouter`+`Routes` |
| 状态 | 组件内部 `this.state` + React Context（极少） | 无 Redux/Zustand |
| 图表 | **echarts 5.6**（Workflow 流程图） | |
| 样式 | 全局/页面 CSS + **内联 style 对象** | 未用 CSS Modules / Tailwind（虽已安装） |
| 测试 | Jest 29 + Testing Library | 业务代码基本无测试 |
| 类型 | **纯 JavaScript（无 TypeScript）** | 无 tsconfig |

**环境变量**：CRA 约定，仅 `REACT_APP_*` 暴露给客户端，`.env` 不提交。

## 3. 业务功能（Key Features）

管理后台覆盖的云服务领域（列在侧栏服务菜单 `src/utils/fixmenu.js`）：

- **统一登录 SSO**：OAuth2 token 交换（`src/pages/SSO.js`）
- **仪表盘 Home**：服务导航网格、新闻、通知（`src/pages/Home.js`）
- **IAM / EIAM**：用户管理（`Users.js`）、企业 IAM 产品/组/端点（`EIam*.js`）、OAuth2 开发者应用（`AppsList.js`、`ClientList.js`）、授权管理（`Grant/`）
- **Workflow 工作流引擎**：可视化流程图（echarts 有向图）、节点/表单管理（`pages/Workflow/`）
- **消息服务**：SMS（`Comm/Resource/Sms/`）、SES 邮件（`Comm/Resource/Ses/`）、推送（`Comm/Push/`）
- **存储与备份**：对象存储 endpoint/bucket（`Storages/`）、数据备份（`Comm/data/Backup.js`）
- **大数据爬虫**：引擎/目标/规则/模型/快照/订阅（`Bigdata/crawler/`）
- **计算调度**：任务/注册中心/执行组（`Calc/Scheduler/`）
- **网络 INP**：域名、端口转发、客户端（`Network/Inp/`）
- **翻译**：语料库、语料组（`Translate/`）
- **SaaS**：门户、服务、产品（4PL 物流、仓库、小程序）（`Saas/`）
- **自服务**：订单（`Self/Order/`）、财务发票（`Self/Finance/`）、企业信息（`Self/corp/`）
- **市场与小工具**：Marketplace、XLS 生成任务（`Generate/`）

## 4. 项目结构 / 项目图谱（Project Map）

```
web.hottol.com/
├── src/                          # 应用源码
│   ├── components/               # 复用组件
│   │   ├── menu/productMenu.js
│   │   ├── System/PageHeader.js, RouterMapping.js
│   │   ├── AsyncComponentLoad.js # 动态 import HOC（目前路由未用）
│   │   └── ServiceMenus.js       # 侧栏服务导航
│   ├── layout/                   # Layout.js（主布局）、DefaultLayout.js、SideLayout.js
│   ├── pages/                    # 页面（按业务领域分目录，见第 3 节）
│   ├── routes/router.js          # 路由定义（createBrowserRouter 数组）
│   ├── utils/
│   │   ├── request.js            # ★ Axios 实例 + apiUrl/GWAPIUrl + HttpPost/GWPost
│   │   ├── apis.js               # ★ ~60+ 具名 API 封装函数
│   │   ├── fixmenu.js            # 固定菜单定义
│   │   ├── FormatUtils.js        # JSON 数据格式转换
│   │   ├── FormUtils.js          # 动态表单字段渲染
│   │   ├── globalData.js         # React Context
│   │   ├── loading.js            # 全屏 loading 遮罩
│   │   └── tools.js              # 日期格式化
│   ├── index.js                  # 入口（createRoot）
│   └── style.css                 # 全局样式 + CSS 自定义属性（--primary-head-height 等）
├── config/                       # Webpack/环境配置（CRA eject）
├── public/                       # 静态资源、index.html、manifest.json
├── scripts/                      # build/start/test 脚本
├── build/                        # 生产构建产物
└── openspec/                     # OpenSpec 规范变更（开发流程）
```

**关键数据流**：
页面组件 → `src/utils/apis.js`（或直接调用 `HttpPost`）→ `src/utils/request.js`（Axios 实例，自动拼接 API 域名）→ 后端 apigate。

## 5. 实现方法（Implementation Patterns）

- **类组件唯一**：`class X extends React.Component`，构造器 `this.state` + `this.setState()`；仅 `App.js` 例外使用一次 `useState`。**不要在业务组件中引入函数式组件/hooks 依赖现有旧代码风格，除非该页面本身是新写的。**
- **数据获取**：每个页面自带 `GetTable` / `MakeSearch` 方法在 `componentDidMount`/回调中调用 API；分页、loading 由页面自行管理 `this.state.tableData` / `tableLoad`。无 React Query / SWR 抽象。
- **请求封装**：统一 `HttpPost(url, params)`（自动拼 `apiUrl`）；网关用 `GWPost`（拼 `GWAPIUrl`）。成功判定 `resp.data.code === 200`。
- **表单**：antd `Form` + `onFinish`；表单提交后检查响应码，`UI.message.success/error` 提示。
- **动态表单**：`FormUtils.js` 依据 `formType`（radio/checkbox/select/number/textarea/input）渲染字段。
- **深拷贝**：编辑前 `JSON.parse(JSON.stringify(row))`。
- **时序**：状态更新后依赖操作常用 `setTimeout(..., 200)`。
- **错误处理**：API 层拦截器 + 页面 `resp.data.code` 判断 + `UI.message.error`；无集中 ErrorBoundary。

## 6. 编码习惯（Coding Conventions）——必须遵守

- **antd 全量导入**：`import * as UI from 'antd';`，使用 `UI.Button`、`UI.Table`、`UI.Modal`，**不要逐个具名引入**。
- **闭包捕获 `this`**：`var that = this;` 用于回调里取组件实例，**不要用箭头函数改写历史代码**。
- **变量声明**：历史代码大量使用 `var`；新代码可用 `let`/`const`，但**不重写存量 `var`**。
- **命名**：文件/类 PascalCase（`Users.js`/`Layout`）；方法多为 PascalCase（`GetTable`、`MakeSearch`）；状态键 camelCase；CSS kebab-case。
- **导入顺序**：React → antd(`* as UI`) → pro-layout → 内部工具（相对路径）→ CSS。
- **内联样式**：复杂布局以 `style={{}}` 为主，公共样式放 `style.css`。
- **路由**：新页面在 `src/routes/router.js` 注册；保持 `path`/`element`/`children` 结构；嵌套布局可用 `Routes`+`Route`。
- **新增 API**：优先在 `src/utils/apis.js` 添加具名封装，路径小写下划线（`iam/userlist`、`system/usermenu`）。
- **Axios 实例配置**：可在 `request.js` 只改 API 域名（dev 可用 `http://127.0.0.1:6688`），生产域名 `https://api.hottol.com/iam`。
- 不加与本项目风格不符的新依赖；确需引入时走 pnpm。

## 7. 关联后端 `E:\workspace\apigate.hottol.com` 协作要点

前端 `iam.hottol.com` 对应后端 **apigate**（Beego v2 + Go 1.24 单体，模块名 `hottol.com`）。协作定位：

- **前端路径 → 后端路由**：前端 API 路径（如 `iam/userlist`）对应后端 Beego controller 的 `// @router /iam/userlist [post]` 注解（`controllers/` 下各 domain 目录）与 `routers/commentsRouter.go`。
- **请求/响应格式**：后端多数 POST，请求体为 `{key, bizContent, sign}`；统一响应 `{ok, success, code:200, data, msg, timestamp}`；分页 `{total, currpage, pageSize, data}`。`code===200` 为成功，`406` 应用错误，`900` 认证错误。
- **鉴权**：普通 API 走 JWT（`Authorization`）；管理面 `/admin` 走 HMAC 签名（含 `key`）。
- **数据库**：PostgreSQL，表 `tb_` 前缀；XORM + Beego ORM 双栈。前端不直接访问，仅经 JSON API。
- **前端需同步该后端时**：以 `E:\workspace\apigate.hottol.com` 为独立仓库/工作区处理，勿在本仓库内改动后端代码。

> 前后端是一对一协作关系：新增前端管理页面 = 新增后端 controller/路由 + 前端页面 + apis 封装。