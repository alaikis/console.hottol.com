# HOTTOL 前端开发本地规范（AGENTS.md）

> 本文档固化本仓库的技术栈、业务功能、实现方式与编码习惯，作为本地 AI 代理与开发者的强制参考。
> 每次开始编写代码前先阅读本文件；编码风格与本文件冲突时，以本文件为准。

## 1. 项目定位

本项目 **`iam.hottol.com`（HOTTOL / 河图洛书）** 是云平台**管理控制台前端（IAM 门户）**，
为多租户 SaaS 平台提供统一登录（SSO）、服务导航、以及各类云服务的管理界面。

- 工作目录：`E:\workspace\web.hottol.com`
- **关联后端项目：`E:\workspace\apigate.hottol.com`**（Beego v2 + Go 的单体 API 网关/平台后端，简称 apigate）
- 前端通过 HTTP 调用后端 API；新增页面/功能时需前后端路径对应（见第 6 节）。
- 跟随后端完成 T6.5/T7.x 升级后，本门户支持**多租户**：登录后可在归属租户间切换（`X-Tenant-Id` 头，见第 6 节），
  并新增平台管理（`Manage/`）与商业化功能（租户/套餐/配额/计量/计费/账单/审计等，见第 3 节）。

## 2. 技术栈（Tech Stack）

| 分类 | 选型 | 备注 |
|------|------|------|
| 框架 | **React 19**（package.json `^19.2.8`，JSX 自动运行时） | 类组件为主（见编码习惯） |
| UI 库 | **Ant Design (antd) 6**（package.json `^6.6.0`） | 全量 `import * as UI from 'antd'` |
| 布局 | `@ant-design/pro-layout` | `PageHeader` |
| 图标 | `@ant-design/icons`（`^6.3.2`）+ `@fortawesome/react-fontawesome` | 侧栏/头部菜单用 FontAwesome |
| 构建 | **Vite 5.4**（`vite.config.mjs`，esbuild 负责 JSX 自动运行时 transform，`vite-plugin-compression` gzip） | 已由 CRA eject 迁出，原 `config/webpack*` 不再使用；入口 `src/index.jsx` |
| 包管理 | **pnpm**（另有 bun/npm/yarn 锁文件，新增依赖优先走 pnpm） | registry 指向 npmmirror |
| HTTP | **Axios 1**（package.json `1.19.0`，锁文件 `axios@1.19.0`） | 单实例 + 拦截器 |
| 路由 | **react-router-dom 7**（`^7.18.2`，`createBrowserRouter` + `RouterProvider`） | 兼容遗留 `BrowserRouter`+`Routes` |
| 状态 | 组件内部 `this.state` + React Context（极少） | 无 Redux/Zustand |
| 图表 | **echarts 5.6**（Workflow 流程图） | |
| 样式 | 全局/页面 CSS + **内联 style 对象** | 未用 CSS Modules / Tailwind（虽已安装） |
| 测试 | **Vitest 2**（`^2.1.9`，`npm test`=vitest）+ Testing Library + jsdom | 测试文件统一在 `src/__tests__/`；package.json 中 jest 块为 CRA 遗留配置，非现行运行器 |

**环境变量**：Vite 约定，仅 `VITE_*` 暴露给客户端（`VITE_API_URL`/`VITE_GW_API_URL`/`VITE_SSO_URL`/`VITE_APP_ORIGIN`，见 `.env.example`）；`.env*` 不提交。
新增页面如需后端新端点，按第 6 节走前后端路径对应。

## 3. 业务功能（Key Features）

管理后台覆盖的云服务领域（侧栏服务菜单 `src/utils/fixmenu.js`）：

- **统一登录 SSO**：OAuth2 token 交换（`src/pages/SSO.js`）
- **仪表盘 Home**：服务导航网格、新闻、通知（`src/pages/Home.js`）
- **IAM / EIAM**：用户管理（`Users.js`）、企业 IAM 产品/组/端点（`EIam*.js`）、OAuth2 开发者应用（`AppsList.js`、`ClientList.js`）、授权管理（`Grant/`）
- **多租户**：登录租户列表与切换（`/tenant/list`、`/tenant/switch`、`/tenant/current`，页面见 `Tenant/`，切换后 `localStorage.currentTenantId` + 请求头 `X-Tenant-Id`）
- **平台管理 Manage/**（T6.3 起新增，管理面 `AdminPost` 调 `/admin/*`，见 `src/pages/Manage/` 与 `src/utils/fixmenu.js`）：
  - 组织架构：部门/成员（`/admin/org/*`）
  - 租户管理：`/admin/tenant/*`
  - 开发者应用 / RBAC 角色权限 / 审计日志 / 系统配置
  - 商业化：套餐（`/admin/package/*`）、配额（`/admin/quota/*`）、用量（`/admin/usage/*`）、告警（`/admin/alert/*`）、计费（`/admin/billing/*`）、账单（`/admin/billing/statement/*`）
  - 消息中心：模板（`/admin/template/*`）、通道（`/admin/channel/*`）、Webhook（`/admin/webhook/*`）、发送记录与统计（`/admin/message/*`）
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

> 新增管理页面的菜单项统一在 `src/utils/fixmenu.js` 的 Manage 区段登记（含 `endpoint` 字段指向后端 `/admin/*`）。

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
│   │   └── Manage/               # 平台管理（T6.x 新增，AdminPost 调 /admin/*）
│   ├── routes/router.js          # 路由定义（createBrowserRouter 数组）
│   ├── __tests__/                # Vitest 测试（fixmenu/ProtectedRoute/request 等）
│   ├── utils/
│   │   ├── request.js            # ★ Axios 实例 + HttpPost/GWPost/AdminPost/getSigure
│   │   ├── apis.js               # ★ 具名 API 封装函数（含 tenant/list、tenant/switch 等新封装）
│   │   ├── fixmenu.js            # 固定菜单定义（含 Manage 区段）
│   │   ├── FormatUtils.js        # JSON 数据格式转换
│   │   ├── FormUtils.js          # 动态表单字段渲染
│   │   ├── globalData.js         # React Context
│   │   ├── loading.js            # 全屏 loading 遮罩
│   │   ├── icons.js              # ★ 侧栏菜单图标解析（resolveMenuIcon 四层解析链）
│   │   ├── ssoConfig.js          # ★ SSO 配置 + appendSsoCode 回跳补带 code
│   │   └── tools.js              # 日期格式化
│   ├── index.jsx                 # 入口（createRoot，注意是 .jsx 非 .js）
│   └── style.css                 # 全局样式 + CSS 自定义属性（--primary-head-height 等）
├── vite.config.mjs               # Vite 构建/代理/测试（vitest include）配置
├── public/                       # 静态资源、index.html、manifest.json
├── scripts/                      # 脚本（check-icons.mjs 等）
├── build/                        # 生产构建产物（vite build）
├── docs/                         # 项目文档（rollback-plan.md、developer-guide.md 等）
└── openspec/                     # OpenSpec 规范变更（开发流程）
```

**关键数据流**：
页面组件 → `src/utils/apis.js`（或直接调用 `HttpPost`/`AdminPost`）→ `src/utils/request.js`（Axios 实例，自动拼接 API 域名、注入穿透认头）→ 后端 apigate。

## 5. 实现方法（Implementation Patterns）

- **类组件唯一**：`class X extends React.Component`，构造器 `this.state` + `this.setState()`；仅 `App.js` 例外使用一次 `useState`。**不要在业务组件中引入函数式组件/hooks 依赖现有旧代码风格，除非该页面本身是新写的。**
- **数据获取**：每个页面自带 `GetTable` / `MakeSearch` 方法在 `componentDidMount`/回调中调用 API；分页、loading 由页面自行管理 `this.state.tableData` / `tableLoad`。无 React Query / SWR 抽象。
- **请求封装**：统一 `HttpPost(url, params)`（自动拼 `apiUrl`）；网关用 `GWPost`（拼 `GWAPIUrl`）；管理面用 `AdminPost(url, params)`（自动拼 `{key, bizContent}` + HMAC 签名头）。成功判定 `resp.data.code === 200`。
- **表单**：antd `Form` + `onFinish`；表单提交后检查响应码，`UI.message.success/error` 提示。
- **动态表单**：`FormUtils.js` 依据 `formType`（radio/checkbox/select/number/textarea/input）渲染字段。
- **深拷贝**：编辑前 `JSON.parse(JSON.stringify(row))`。
- **时序**：状态更新后依赖操作常用 `setTimeout(..., 200)`。
- **错误处理**：API 层拦截器（900 → 跳 SSO）+ 页面 `resp.data.code` 判断 + `UI.message.error`；管理面凭据缺失时 `AdminPost` 返回 `isAdminCredentialError` 标记（页面据此显示「未配置管理密钥」引导，不崩溃）。

## 6. 编码习惯（Coding Conventions）——必须遵守

- **antd 全量导入**：`import * as UI from 'antd';`，使用 `UI.Button`、`UI.Table`、`UI.Modal`，**不要逐个具名引入**。
- **闭包捕获 `this`**：`var that = this;` 用于回调里取组件实例，**不要用箭头函数改写历史代码**。
- **变量声明**：历史代码大量使用 `var`；新代码可用 `let`/`const`，但**不重写存量 `var`**。
- **命名**：文件/类 PascalCase（`Users.js`/`Layout`）；方法多为 PascalCase（`GetTable`、`MakeSearch`）；状态键 camelCase；CSS kebab-case。
- **导入顺序**：React → antd(`* as UI`) → pro-layout → 内部工具（相对路径）→ CSS。
- **内联样式**：复杂布局以 `style={{}}` 为主，公共样式放 `style.css`。
- **路由**：新页面在 `src/routes/router.js` 注册；保持 `path`/`element`/`children` 结构；嵌套布局可用 `Routes`+`Route`。
- **新增 API**：优先在 `src/utils/apis.js` 添加具名封装，路径小写下划线（`iam/userlist`、`system/usermenu`、`tenant/list`、`admin/system/configure/list`）。
- **管理面调用（AdminPost）**：`/admin/*` 接口一律用 `request.js` 的 `AdminPost(url, params)`；它自动组装 `{key, bizContent}` 并按后端 `GetSigure` 算法计算 HMAC 签名（Web Crypto，与 Go 字节对齐）放入 `Authorization` 头。
  - 前置条件：`localStorage` 配置 `hottol_admin_key` / `hottol_admin_secret`（系统开发者凭据，凭据缺失时 `AdminPost` 拒绝并返回 `isAdminCredentialError`）；
  - 参数约束：**bizContent 不能为空**（后端 mode2 验签要求解包字段数 > 0）；**签名参数避免传数组 / null 值**（前后端序列化差异会判签失败）；
  - 不能在拦截器里用 `AppToken` 覆盖 `AdminPost` 已设置的 `Authorization` 头（`request.js` 仅在无 Authorization 时才补 AppToken）。
- **租户头（X-Tenant-Id）**：请求拦截器对所有请求注入当前租户（`localStorage.currentTenantId`，缺省时从 JWT claims 的 `tenant_id`/`merchant_id` 兜底）；切换租户走 `tenant/switch` 成功后写入；后端 `TenantFilter` 做归属校验，越权值静默回退默认租户。
- **测试约定**：**Vitest**（`pnpm test`/`npm test`），测试文件放 `src/__tests__/`，配置见 `vite.config.mjs` 的 `test.include`；`src/App.test.js` 为 CRA 遗留已排除，勿在业务测试中引用 jest 配置块。后端验收测试在 apigate（`go test` + `models/services/acceptance_*_test.go`），前后端改动后按需对照执行。
- **Axios 实例配置**：可在 `request.js` 只改 API 域名（dev 可用 `http://127.0.0.1:6688`），生产域名 `https://api.hottol.com/iam`；Vite 代理见 `vite.config.mjs server.proxy`。
- 不加与本项目风格不符的新依赖；确需引入时走 pnpm。

### 6.1 侧边栏菜单图标解析规范（`src/utils/icons.js`）

侧栏菜单图标由 `resolveMenuIcon(menu)` 按以下四层解析链确定（优先级从高到低）：

1. **显式映射**：`menu.icon` 非空时查 FA→lucide `map` 精确命中（如 `faKey` → `Key`）；
2. **归一化映射**：`map[toPascal(icon)]` 命中；`toPascal` 将连字符 FA 名转驼峰（`fa-paint-brush` → `faPaintBrush`），并丢弃 FA4 轮廓变体结尾 `-o`（`fa-file-excel-o` → `faFileExcel`）；
3. **中文名启发式**：`icon` 为空或占位值时，按菜单名称关键词短路匹配（有序，如「订阅」先于「用户」、「计划」先于「任务」）；
4. **code 兜底**：名称未命中时按 `menu.code` 小写包含判断（如 `inp` → `Network`、`scheduler` → `Clock`），防未来新菜单再落问号；
5. 最终兜底返回 `HelpCircle`。

**新增菜单图标规则**：后端 `tb_menus` 新增菜单时，若 `icon` 字段为空且名称不在启发式规则内，优先在后端补全 `icon` 字段（连字符 FA 名，如 `fa-new-icon`）；前端侧仅在 `menu.code` 兜底规则覆盖不到时追加名称启发式条目。修改解析链时**必须保证既有菜单解析结果逐条不变**（运行 `src/__tests__/icons.test.js` 的 DB 全量回归断言验证）。

### 6.2 SSO 回跳外部系统补带 code 规范（`src/utils/ssoConfig.js`）

外部系统经 graph 登录回跳至 devhub `/sso?code=xxx&redirectUrl=<外部绝对URL>` 时，前端兑换 token 后跳转 `redirectUrl` 必须携带 `code` 参数（`appendSsoCode(url, code)`），否则外部系统无法完成登录。规范：

- **`appendSsoCode(url, code)`**（`ssoConfig.js` 导出纯函数）：仅对绝对 URL（`https?://` 开头）补带 `?code=`/`&code=`；相对路径（门户 SPA 内部落地）原样返回；`code` 为空原样返回；
- **接入点**：`SSO.js` 的 `handleRedirect` 出口 + `request.js` 的 `/sso`+token 拦截器分支，两处统一经 `appendSsoCode`；
- **主路径**：后端 apigate `GraphController` 识别绝对 URL 主机非门户自身时直跳 `redirectUrl?code=xxx`（不经 devhub 中间页），前端兜底覆盖仍经中间页的流量；
- **新增 SSO 回跳出口**时必须过 `appendSsoCode`，不可裸赋 `window.location.href = redirectUrl`。

### 6.3 登出跳转保护清理规范

`request.js` 的 `sso_redirect_guard` 实现 30 秒窗口内 ≥5 次跳转则停止自动跳转（防死循环）。登出时必须补调 `clearSsoRedirectGuard()`（已从 `request.js` 导出），清除残留计数，避免退出→重登周期中累计计数误触「登录跳转异常」保护弹窗。规范：

- **登出处理**：`Layout.js` 登出 onClick 在 `localStorage.removeItem("appToken")` / `removeItem("currentTenantId")` 之后立即调用 `clearSsoRedirectGuard()`；
- **SSO 兑换成功**：`SSO.js` 的 `handleExchange` 成功分支已调 `clearSsoRedirectGuard()`（登录成功即清零，后续正常请求不计入循环）；
- **新增登出/退出入口**时必须补调 `clearSsoRedirectGuard()`。

### 6.4 向后兼容约束（全局规范）——必须遵守

**存量功能持续可用是全局硬性规范**。新增能力一律是「增量」：

1. 不得修改/删除任何存量 API 路径、请求体、响应信封或鉴权方式（既有端点消费者——登录态、菜单接口、各业务页面——必须零破坏，验收门禁见 T7.4 ACCEPTANCE.md §1）；
2. 存量 `var` / 类组件 / `HttpPost` 调用风格不得改写；
3. 登录态平滑迁移（T7.2）：新旧 token（JWT claim 双写 `tenant_id`+`merchant_id`）与新旧菜单消费方必须在迁移期内长期并存；前端取租户标识优先 `tenant_id`、兜底 `merchant_id`；
4. 新增页面/字段只做加号操作；确需行为变更时先确认对存量消费者的影响，并保留兼容开关或降级路径。

## 7. 关联后端 `E:\workspace\apigate.hottol.com` 协作要点

前端 `iam.hottol.com` 对应后端 **apigate**（Beego v2 + Go 1.24 单体，模块名 `hottol.com`）。协作定位：
- **前端路径 → 后端路由**：前端 API 路径（如 `iam/userlist`）对应后端 Beego controller 的 `// @router /iam/userlist [post]` 注解（`controllers/` 下各 domain 目录）与 `routers/commentsRouter.go`。
- **请求/响应格式**：后端多数 POST，请求体为 `{key, bizContent}`（签名放 `Authorization` 头）；统一响应 `{ok, success, code:200, data, msg, timestamp}`；分页 `{total, currpage, pageSize, data}`。`code===200` 为成功，`406` 应用错误，`429` 限流（可退避重试），`900` 认证错误（前端自动跳 SSO）。
- **鉴权分四路**：① 普通 API 走 `AppToken <base64-JWT>`（用户登录态）；② `/admin/*` 走 `key + bizContent + HMAC`（`AdminPost`，前端约定）；③ 开发者应用走 key + HMAC（Bearer 分支）；④ OAuth2/OIDC 标准协议（`/oauth2/*`、`/.well-known/*`）。
- **租户上下文**：所有请求头携带 `X-Tenant-Id`（前端拦截器注入），后端 `TenantFilter` 归属校验。
- **API 参考与接入**：端点全量清单见 apigate `docs/api-reference.md`，接入步骤见 apigate `docs/developer-guide.md`。
- **数据库**：PostgreSQL，表 `tb_` 前缀；XORM + Beego ORM 双栈。前端不直接访问，仅经 JSON API。
- **前端需同步该后端时**：以 `E:\workspace\apigate.hottol.com` 为独立仓库/工作区处理，勿在本仓库内改动后端代码。

> 前后端是一对一协作关系：新增前端管理页面 = 新增后端 controller/路由 + 前端页面 + apis 封装。

## 8. 关联分布式客户端 `E:\workspace\com.alaikis.task` 协作要点（Celery 异步任务）

前端部分页面（市场/小工具「XLS 生成任务」`Generate/`，见第 3 节）的**重新生成/手动推送**动作并非同步返回结果，而是触发 apigate 向 RabbitMQ 投递一条 Celery 异步任务，由 Python 分布式客户端 **`com.alaikis.task`** 消费执行。三仓库构成完整链路：

```
前端「重新生成」(Generate/XlsGenerateTask.js)
   │  apis.fileCloudGenerateTaskMeshWork(taskId, "generate")
   ▼
apigate  /file-cloud/generate/task/re-execute (biz) 或 /admin/file-cloud/generate/task/re-execute (admin)
   │  TaskUtils.AlaiFileGenerateAsyncTask(taskId, "task.generate.hotFileGenerate")
   │  组装 Generate.TaskScheduler{XlsGenerateTask, Cmd} 推 RabbitMQ `taskamqp/asynctask`
   ▼
com.alaikis.task  Celery worker (main.appGate)
   │  importlib 动态加载 client/service/<cmd 段>.py，调用同名函数
   ▼
执行生成 → 回写 apigate /admin/file-cloud/generate/* 更新 result/has_pushed → 前端轮询/刷新列表取 result.url
```

### 8.1 客户端技术栈（com.alaikis.task）

| 分类 | 选型 | 备注 |
|------|------|------|
| 语言/运行时 | **Python 3.11**（`.python-version`），.venv | 部署于 `/home/apps/task/com.alaikis.task-cluster/` |
| 任务框架 | **Celery**（RabbitMQ broker `amqp://…/asynctask`，队列 `asynctask`） | `conf/celery_configure.py` 建 `app=Celery('asynctask')`，`C_FORCE_ROOT=True`，单 worker 内存上限 500MB |
| 任务入口 | **`main.appGate(param)`**（`@app.task`） | 唯一 Celery 任务；`param.cmd` 形如 `task.generate.hotFileGenerate`，`importlib` 加载 `client.service.task.generate.hotFileGenerate` 并调用 |
| 业务实现 | `client/service/<域>/<模块>.py` 中的**模块级函数** | 域目录：`task/`、`push/`、`sync/`、`channel/`、`build/`、`deploy/`、`distribution/`；函数名须与 `cmd` 末段一致 |
| 生成执行器 | `repo/exec/<generate_type>.py`，函数 `<target_suffix>Generate` | `xls.py` 提供 `xlsxGenerate`/`csvGenerate`，经 `std` RPC 调后端 `file.generator.*` 出文件 |
| 调 apigate API | `libs/python/apis/dev/hottol/HTAdminCliectV1`（`/admin/*`，HMAC 签名，`HTConfig` 凭据） | 与前端 `AdminPost` 同一套 `{key, bizContent}` + HMAC-SHA256 签名约定 |
| 调业务 RPC | `libs/python/apis/dev/std/std`（`/op/` 网关，`make_rpc_request` → `biz/bi/rpc/request`） | 非 admin 面 |
| 重试 | `utils/RetryUtil.py` `retry_soft`（软错误退避重试，硬错误立即抛） | `generate.py` 用其包裹 `_run_generate_with_retry` |
| 配置 | `conf/config.py`（`HTConfig` key/secret/env、`MQ_BASE_URI`、目录自动创建）+ `celeryconfig.py`（pickle/json 接受、启动重试） | 环境变量 `.env`（dotenv） |
| 轮询分发器 | `distributor.py`（`dispatch_app_gate` 手动投 Celery；`fileGenerateTaskWatch`/`hotFileGenerateNotifying` 拉取待生成/待推送任务批量分发） | 与 MQ 消费互补 |

### 8.2 数据流与关键约定（必须遵守）

- **cmd 分发契约**：apigate 侧写死的 `cmd` 字符串（`"task.generate.hotFileGenerate"`、`"push.Notiyication.hot_file_generate_notify"`）必须与 `client/service/**` 中「包路径 + 函数名」一一对应；新增生成任务 = 在 `client/service/` 加模块函数 + apigate `AlaiFileGenerateAsyncTask` 传对应 cmd。改 cmd 须两端同步。
- **任务体来源**：Celery 收到的 `param` 是 apigate `TaskScheduler` 序列化产物——整行 `XlsGenerateTask` 字段 + `cmd`；`hotFileGenerate` 内 `task["id"]/["fields"]/["task_params"]/["generate_type"]/["target_suffix"]` 均取自该体。
- **签名与响应判定**：`HTAdminCliectV1._request` 成功才返回含 `code:200` 与 `data` 的信封；**HTTP 非 200 时返回 `{"code":状态码, "msd":响应体}`（不含 `data`）**，业务失败（`code!=200`）同样无 `data`。
- **⚠️ 历史缺陷与后端修复（`generate.py` 裸 `["data"]` 崩溃）**：`generate.py:37` 曾直接 `hotApi.file.getFileGenerateTaskItems({...})["data"]`，一旦该调用被拒（HTTP 非 200 或业务失败，响应无 `data` 键）即抛 `KeyError: 'data'`（task_id=507 日志崩溃）。**后端已于 2026-10-08 在 `repository/middleware/AdminAuthMiddeware.go` 修复**：`AdminAuthFilter` 现支持「裸 bizContent 双信封」——旧 celery 客户端 `HTAdminCliectV1` 只发 `bizContent`（不含顶层 `key`），修复后从 `bizContent` 解包 map 兜底取 `key`，使 `/admin/*` 签名鉴权对裸 bizContent 请求恢复可用。客户端新增/修改取数逻辑仍建议先判 `resp.get("code")==200` 再取 `resp["data"]`，杜绝裸 `["data"]` 下标。
- **重新生成路径**：前端「重新生成」→ `re-execute`（`work_code=generate`）→ 重新分发 `task.generate.hotFileGenerate`；「手动推送」→ `work_code=notify` → 分发 `push.Notiyication.hot_file_generate_notify`。二者均由 Celery 执行，**结果异步落库**，前端需刷新列表读 `result.url`，不能假定同步返回。

> 三仓库为 1:1:1 协作：`web.hottol.com`（触发/展示）↔ `apigate.hottol.com`（API/投递 MQ）↔ `com.alaikis.task`（Celery 消费/生成执行）。改动任一环的 cmd、cmd 参数、`/admin/file-cloud/generate/*` 接口签名时，须同步评估另外两环；分布式客户端以 `E:\workspace\com.alaikis.task` 为独立工作区处理，勿在前端或 apigate 仓库内改动 Python 客户端代码。

## 9. 上下文压缩规范（Context Compression）

> 本节为 Impetus 开发流程的强制规范，防止长会话中上下文丢失导致开发规范执行不一致。

### 9.1 触发时机

以下场景**必须**执行上下文压缩：

- 单次会话上下文接近模型限制时
- 长任务中途保存或暂停时
- 任务/阶段切换前（如 open → design、design → build）
- 主动触发上下文压缩时（如用户要求压缩、平台自动压缩）

### 9.2 压缩输出

上下文压缩 MUST 生成以下两个文件（由 `impetus-handoff.sh` 自动生成，禁止手工编写）：

```
openspec/changes/<name>/.impetus/handoff/
├── spec-context.json    # 机器索引：change、phase、canonical spec、source paths、hash
└── spec-context.md      # 供阅读的确定性摘录：source path、line range、sha256、摘录内容
```

- `spec-context.json` 包含结构化元数据，供工具链解析
- `spec-context.md` 包含带来源标记的摘录，超出预算时标记 `[TRUNCATED]` 并保留 Full source 路径

### 9.3 恢复标准动作

上下文压缩后恢复时，**必须**执行：

```bash
impetus-state check <name> <phase> --recover
```

脚本输出结构化恢复上下文（阶段、已完成字段、待完成字段、Recovery action），按指示继续。禁止在未运行恢复检查前继续编码。

### 9.4 强制要求

- 任何导致上下文压缩的操作后，**必须在最终回复中注明恢复路径**，格式：
  ```
  恢复路径：`impetus-state check <name> <phase> --recover`
  ```
- 禁止手工编辑 `.impetus.yaml`；状态更新必须通过 `impetus-state set` 或 `impetus-state init`
- 压缩输出文件由脚本生成，禁止 agent 临场手写 summary 代替
- `brainstorm-summary.md` 是 brainstorming 恢复检查点，不是最终 Design Doc；Design Doc 必须保存到 `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`

### 9.5 与现有工具链的集成

- OpenSpec change 的 `.impetus.yaml` 中 `handoff_context` 和 `handoff_hash` 由 `impetus-handoff.sh` 自动维护
- 阶段守卫（`impetus-guard.sh`）会强制校验 `handoff_hash` 与当前 OpenSpec 产物的一致性
- 上下文压缩失败或 hash 不匹配时，阶段守卫会拒绝流转，必须重新生成 handoff