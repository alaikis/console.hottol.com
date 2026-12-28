## ADDED Requirements

### Requirement: 旧实现可回滚备份
迁移前的 Vite SPA 实现 SHALL 完整保留在 `v1/` 目录，include 源码与构建配置。

#### Scenario: 回滚到旧实现
- **WHEN** 需要回滚到迁移前版本
- **THEN** 可直接从 `v1/`（及 git 基线 `d565bc0`）恢复原 Vite 工程运行

#### Scenario: 回滚运行
- **WHEN** 从 `v1/` 恢复源码与配置后执行 `npm install && npm run dev`
- **THEN** 原 Vite 工程可正常启动并渲染页面（回滚路径可运行，不依赖已删除的 Vite 配置）

### Requirement: Next.js App Router 接管路由
业务页面 SHALL 通过 `app/` 目录约定式路由提供（替代 `react-router` 的 `createBrowserRouter`）。

#### Scenario: 访问业务路由
- **WHEN** 用户访问 `/user/manage` 等任一原路由
- **THEN** 由 `app/` 下对应 `page.jsx` 渲染，不依赖 `react-router` 运行

### Requirement: 流式 SSR
首屏 HTML SHALL 由服务端流式输出，外壳先到、路由内容在 Suspense 边界内补齐。

#### Scenario: 首屏流式返回
- **WHEN** 浏览器请求任意业务路由
- **THEN** 服务端先返回 HTML 外壳（可含骨架），再流式补全页面内容

### Requirement: 登录验证中间件
未登录访问业务路由 SHALL 被中间件拦截并跳转 `/sso`；API 请求未登录返回 `{code:900}`。

#### Scenario: 未登录访问受保护页面
- **WHEN** 请求头无有效 `appToken` cookie 访问 `/user/manage`
- **THEN** 302 跳转到 `/sso?redirectUrl=/user/manage`

#### Scenario: 已登录访问
- **WHEN** 存在有效 `appToken` cookie
- **THEN** 正常渲染该页面

#### Scenario: API 未登录回落
- **WHEN** 请求 `/api/*` 路由且无有效 `appToken` cookie
- **THEN** 返回 HTTP 200 且响应体为 `{code:900}`（与存量 900 认证语义对齐，前端据此触发 SSO 跳转）

### Requirement: 多语言能力（Laker）
文案 SHALL 通过 LakerTranslation（token/senseId 复用 e2c-cms）提供多语言翻译与切换。

#### Scenario: 切换语言
- **WHEN** 用户切换语言
- **THEN** `localStorage.lanCode` 更新，页面文案按新语言显示

### Requirement: 功能删除
「翻译服务」与「工作流」功能 SHALL 从菜单与路由中移除。

#### Scenario: 菜单不再展示已删除功能
- **WHEN** 打开门户菜单
- **THEN** 不再出现「翻译服务」「工作流」分组；对应路由不可访问
