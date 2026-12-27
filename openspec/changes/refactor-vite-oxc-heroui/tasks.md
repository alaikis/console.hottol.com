# Tasks: refactor-vite-oxc-heroui

## Section 0 — 根目录清理与基线

- [x] 0.1 删 Next 残留：`next.config.mjs`、`jsconfig.json`、`ssr/`、`src/ssr/` + `package.json` 的 `next` 依赖（本会话完成）
- [x] 0.2 `.env.development` / `.env.production` 改回 `VITE_*`；`request.js` / `ssoConfig.js` 的 `NEXT_PUBLIC_*` 改回 `import.meta.env.VITE_*`（本会话完成）
- [x] 0.3 功能精简保留：Translate/Workflow 页 + 路由 + 菜单分组删除（继承 300ec7d，不回滚）
- [ ] 0.4 提取保留源（重写前一次性抽取，作为 design 附件 `docs/superpowers/extract/`）：
  - `routes.txt`（57 页 path → 组件映射，源 `src/routes/router.js`）
  - `apis.md`（`src/utils/apis.js` 具名封装清单 + 每 API 路径/请求体/响应信封/鉴权方式）
  - `features.md`（57 页 × 功能描述：每页 CRUD/表单/弹窗/操作项）
- [x] 0.5 `pnpm install` 同步 lockfile（移除 next 依赖记录），确认 `pnpm dev` 可跑（Vite）

## Section 1 — 清空 src 与 Vite + Oxc 构建器

- [ ] 1.1 `rm -rf src`（旧代码全部清空，保留源已抽到 `docs/superpowers/extract/`）
- [x] 1.2 `vite.config.mjs` 配 `@vitejs/plugin-react` + 别名（`@` → `./src`）+ 代理（`/api` → `127.0.0.1:6688`）
- [x] 1.3 Oxc 集成：`package.json` scripts 加 `lint`（`oxc check .`）；确认 Oxc 仅作 lint/transform CLI，不进构建管线
- [x] 1.4 移除 antd 三件套依赖（`antd` / `@ant-design/icons` / `@ant-design/pro-layout`），`pnpm install` 同步
- [ ] 1.5 重建 `src/` 新结构（`main.jsx` 入口 + `app/` + `layouts/` + `lib/` + `components/` + `styles/`，见 design §7）
- [ ] 1.6 `pnpm build` 跑通（Vite），产物 `dist/`

## Section 2 — 基础设施重写（lib + providers + 壳层 + 路由表）

> 57 页重写的地基：API 层、登录态、路由表、HeroUI 壳层全部从零写，页面重写才依赖本节。

- [ ] 2.1 `src/lib/request.js`：axios 单例 + 请求/响应拦截器（`X-Tenant-Id` 注入、900/401 跳 SSO、`sso_redirect_guard` + `clearSsoRedirectGuard`），导出 `HttpPost`/`GWPost`/`AdminPost`/`getSigure`/`decodeJwtClaims`/`getClaimTenantId`（签名语义与旧 `request.js` 逐字对齐，`import.meta.env.VITE_*`）
- [ ] 2.2 `src/lib/apis.js`：具名 API 封装（按 `extract/apis.md` 清单逐条对齐路径/请求体，零破坏）
- [ ] 2.3 `src/lib/auth.js`：登录态解析（`localStorage.appToken` → claim 双读 `tenant_id`/`merchant_id`）+ `AuthProvider`/`TenantProvider`（函数组件 Context）
- [ ] 2.4 `src/app/routes.jsx`：`createBrowserRouter` 路由表（57 页 path 按 `extract/routes.txt`，element 指向新函数组件占位，逐域填充）
- [ ] 2.5 `src/app/providers.jsx`：HeroUI（`I18nProvider`+`ToastProvider`）+ Auth + Tenant Provider 包裹
- [ ] 2.6 `src/layouts/PortalLayout.jsx`：HeroUI 壳层（Header 线性布局 + 侧栏 `Menu` + `<Outlet/>`）+ 域子布局（`dev`/`user`/`admin` 侧栏差异）
- [ ] 2.7 `<RequireAuth>` 路由守卫（未登录重定向 `/sso?redirectUrl=...`；`superUser`/`permissions` 细粒度校验）
- [ ] 2.8 Laker i18n：`src/lib/i18n/`（IIFE 拷贝或经 `scripts/vendor-laker-iife.cjs` 生成 + `t`/`useT`/`setLocale`，token/senseId 同源 e2c-cms）+ Header 语言切换

## Section 3 — 壳层 + 设计体系（HeroUI + unslop）

- [ ] 3.1 unslop 设计 token 落地：`src/styles/globals.css` 墨黑商务体系（spacing/type/color/elevation），写 `.unslop/context.md`
- [ ] 3.2 HeroUI 主题：`createTheme` 覆盖 primary 为墨黑（主按钮/链接墨黑，对齐旧 design-tokens 的 antd 覆盖意图）
- [ ] 3.3 高频组件映射表：`Button`/`Input`/`Select`/`Modal`/`Tag`/`Table`/`Form` 的 HeroUI 原生 API + 迁移注意事项（HeroUI Form 受控、Table 受控 data、message→Toast）；写 `src/components/` 复用包装件（`DataGrid`/`PageHeader`/表单壳）

## Section 4 — 业务页按域重写（函数组件 + hooks + HeroUI）

> 每页重写：从 `extract/features.md` 取功能事实，函数组件 + `useState`/`useEffect`/`useCallback` + HeroUI 组件；数据获取 `useEffect` + `lib/apis` 调用；表单 HeroUI 受控；表格 HeroUI 受控 data；弹窗 HeroUI Modal；提示 HeroUI Toast。逐域写 vitest。

- [ ] 4.1 公开页（4）：`/sso`（SSO 兑换函数组件）、`/login`（重定向 /sso）、`/no-permission`（NoPermission）、404（NotFound）
- [ ] 4.2 `/user/*` 域：IAM（Users）+ eiam（EIamProduct/Group/Endpoint）+ finance（Invs）+ order（Recharge）
- [ ] 4.3 `/devops/*` 域：sms（6 页）+ ses（3 页）+ storage（Endpoints/Buckets）
- [ ] 4.4 `/calc/*` + `/report/*` + `/files/generate/task`：scheduler（Job/Registry/ExecuteGroup）+ backup + report（TemplateList/RecordList）+ xls 生成
- [ ] 4.5 `/network/inp/*` + `/comm/msg-push/*`：Inp（Domains/Ports/Client）+ Push（Channels/Consumer/Record）
- [ ] 4.6 `/grant/*` + `/applications/*`：Grant（list/group）+ Developer（AppsList/ClientList/Authorizes）
- [ ] 4.7 `/manage/*`（13 页）：OrgDept/OrgMember/TenantList/DeveloperList/RbacList/审计占位/SystemConfig/PackageList/QuotaList/UsageList/AlertList/BillingList/StatementList
- [ ] 4.8 `/case/workorder` + `/corp/info`：WorkOrder + Merchant

## Section 5 — i18n 与 API 收口

- [ ] 5.1 `src/lib/i18n/` 接 `App` 入口 + Header 语言切换（若 2.8 未完成则在此补齐）
- [ ] 5.2 `src/lib/request.js` + `src/lib/apis.js` 全量 API 契约核对（与 `extract/apis.md` 逐条对齐，apigate 零破坏）

## Section 6 — 部署（Vercel + console.hottol.com）

- [ ] 6.1 `vercel.json`：`buildCommand`（`pnpm build`）+ `outputDirectory`（`dist`）+ SPA fallback rewrite（`/(.*)` → `/index.html`）
- [ ] 6.2 `console.hottol.com` 自定义域配置说明（Vercel 加域 + CNAME + 自动 HTTPS）
- [ ] 6.3 部署验证：全路由 + 刷新不 404 + 登录流（`/sso` 兑换 → 业务路由 → 401/900 跳 SSO）

## Section 7 — 验证

- [ ] 7.1 `pnpm build`（Vite + Oxc）跑通
- [ ] 7.2 vitest 全量回归（新组件断言 + 存量 9 测试文件语义保留）
- [ ] 7.3 57 页路由可达 + 表单/表格/弹窗交互实测
- [ ] 7.4 Vercel 部署 + `console.hottol.com` 全路由验证
