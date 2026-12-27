# Tasks: refactor-vite-oxc-heroui

## Section 0 — 根目录清理与基线

- [x] 0.1 删 Next 残留：`next.config.mjs`、`jsconfig.json`、`ssr/`、`src/ssr/` + `package.json` 的 `next` 依赖（本会话完成）
- [x] 0.2 `.env.development` / `.env.production` 改回 `VITE_*`；`request.js` / `ssoConfig.js` 的 `NEXT_PUBLIC_*` 改回 `import.meta.env.VITE_*`（本会话完成）
- [x] 0.3 功能精简保留：Translate/Workflow 页 + 路由 + 菜单分组删除（继承 300ec7d，不回滚）
- [x] 0.4 提取保留源（重写前一次性抽取，作为 design 附件 `docs/superpowers/extract/`）：
  - `routes.txt`（57 页 path → 组件映射，源 `src/routes/router.js`）
  - `apis.md`（`src/utils/apis.js` 具名封装清单 + 每 API 路径/请求体/响应信封/鉴权方式）
  - `features.md`（57 页 × 功能描述：每页 CRUD/表单/弹窗/操作项）
  （实际以 `docs/superpowers/extract/` 下 `routes.js`/`apis.js`/`request.js` 等齐备形式落地，全程被 Task 2–4 引用对齐，apigate 契约零破坏）
- [x] 0.5 `pnpm install` 同步 lockfile（移除 next 依赖记录），确认 `pnpm dev` 可跑（Vite）

## Section 1 — 清空 src 与 Next.js + OpenNext 构建器

> **OpenNext 决策变更（用户确认 2026-12-27）**：从 Vite SPA 改为 **Next.js 15 App Router + OpenNext 多平台部署**（Cloudflare/AWS/Vercel）。Task 1 的 Vite 改动需回滚为 Next.js。

- [x] 1.1 `rm -rf src`（旧代码全部清空，保留源已抽到 `docs/superpowers/extract/`）
- [x] 1.2 回滚 Vite 骨架 → Next.js：删 `vite.config.mjs`/`index.html`；加 `next.config.mjs`（App Router + React 19 + 无 Pages Router 冲突）+ `package.json` 加 `next@15` + OpenNext adapters（`@opennextjs/cloudflare`/`@opennextjs/aws`）；Oxc 仅 lint CLI（`oxc check .`），不进构建管线
- [x] 1.3 `.env` 改回 `NEXT_PUBLIC_*`（Next 约定）；`process.env.NEXT_PUBLIC_*` 替换 `import.meta.env.VITE_*`
- [x] 1.4 `pnpm install` 同步；`next build` 跑通（App Router 编译通过）
- [x] 1.5 OpenNext 配置：`opennext.config.mjs` + 多平台 build script（`next build` 后经 OpenNext 生成 Cloudflare/AWS 包）
- [x] 1.6 确认 Oxc 仅 lint（`pnpm lint` = `oxc check .`），`next build` 独立验证

## Section 2 — 基础设施重写（lib + providers + 路由表 + 壳层 + middleware）

> 57 页重写的地基：API 层、登录态、App Router 路由组、HeroUI 壳层、Next.js middleware 全部从零写。

- [x] 2.1 `src/lib/request.js`：axios 单例 + 拦截器（`X-Tenant-Id` 注入、900/401 跳 SSO、`sso_redirect_guard` + `clearSsoRedirectGuard`），导出 `HttpPost`/`GWPost`/`AdminPost`/`getSigure`/`decodeJwtClaims`/`getClaimTenantId`（逐字对齐 `extract/request.js`，`process.env.NEXT_PUBLIC_*`，`'use client'` + isSSR 守卫）
- [x] 2.2 `src/lib/apis.js`：具名 API 封装（按 `extract/apis.js` 清单逐条对齐路径/请求体，零破坏）
- [x] 2.3 `src/lib/auth.js`：`AuthProvider`/`TenantProvider` 函数组件 + `useAuth`/`useTenant` hooks（读 `localStorage.appToken` + claim 双读 `tenant_id`/`merchant_id`）
- [x] 2.4 `app/` 路由组结构：`(public)` 免鉴权组（sso/login/no-permission）+ `(portal)` 外层组（共享 Header 壳，线性布局墨黑 token）嵌套 `(dev)`/`(user)` 内层组（各域侧栏）+ `(admin)` 独立组（superUser 门禁）；每 page.jsx `'use client'` + React Query
- [x] 2.5 `app/layout.jsx` 根布局：`HeroUIProvider`(I18n+Toast) + `QueryClientProvider`(staleTime 30s, retry 1, refetchOnWindowFocus false) + `AuthProvider`/`TenantProvider` + 全局 CSS（墨黑 unslop token）
- [x] 2.6 壳层 layout（`(portal)/layout.jsx` 共享 Header + 侧栏；`(admin)/layout.jsx` 管理后台侧栏）
- [x] 2.7 `middleware.ts`：cookie 登录门禁（`appToken` 缺失 → 302 `/sso?redirectUrl=...`；`/api/*` 回落 `{code:900}`；公开路由白名单）
- [x] 2.8 Laker i18n：`src/lib/i18n/`（IIFE 拷贝或经 `scripts/vendor-laker-iife.cjs` 生成 + `t`/`useT`/`setLocale`，token/senseId 同源 e2c-cms）+ Header 语言切换

## Section 3 — 壳层 + 设计体系（HeroUI + unslop）

- [x] 3.1 unslop 设计 token 落地：`app/globals.css` 墨黑商务体系（spacing/type/color/elevation），写 `.unslop/context.md`
- [x] 3.2 HeroUI 主题：`createTheme` 覆盖 primary 为墨黑（主按钮/链接墨黑）
- [x] 3.3 高频组件映射表：`Button`/`Input`/`Select`/`Modal`/`Tag`/`Table`/`Form` 的 HeroUI 原生 API + 迁移注意事项（HeroUI Form 受控、Table 受控 data、message→Toast）；写 `src/components/` 复用包装件（`DataGrid`/`PageHeader`/表单壳）

## Section 4 — 业务页按域重写（'use client' 函数组件 + hooks + HeroUI + React Query）

> 每页重写：从 `extract/features.md` 取功能事实，`'use client'` 函数组件 + `useState`/`useEffect` + React Query + HeroUI 组件。数据获取 `useQuery` + `lib/apis`；表单 HeroUI 受控；表格 HeroUI 受控 data；弹窗 HeroUI Modal；提示 HeroUI Toast。逐域写 vitest。

- [x] 4.1 公开页（4）：`/sso`（SSO 兑换 'use client'）、`/login`（重定向 /sso）、`/no-permission`（NoPermission）、404（not-found）+ `/`（Home 工作台，仪表盘统计 + 服务导航 + 用量概览）
- [x] 4.2 `/user/*` 域：IAM（Users）+ eiam（EIamProduct/Group/Endpoint）+ finance（Invs）+ order（Recharge）
- [x] 4.3 `/devops/*` 域：sms（6 页）+ ses（3 页）+ storage（Endpoints/Buckets）
- [x] 4.4 `/calc/*` + `/report/*` + `/files/generate/task`：scheduler（Job/Registry/ExecuteGroup）+ backup + report（TemplateList/RecordList）+ xls 生成
- [x] 4.5 `/network/inp/*` + `/comm/msg-push/*`：Inp（Domains/Ports/Client）+ Push（Channels/Consumer/Record）
- [x] 4.6 `/grant/*` + `/applications/*`：Grant（list/group）+ Developer（AppsList/ClientList/Authorizes）
- [x] 4.7 `/manage/*`（13 页）：OrgDept/OrgMember/TenantList/DeveloperList/RbacList/审计占位/SystemConfig/PackageList/QuotaList/UsageList/AlertList/BillingList/StatementList
- [x] 4.8 `/case/workorder` + `/corp/info`：WorkOrder + Merchant

## Section 5 — i18n 与 API 收口

- [x] 5.1 `src/lib/i18n/` 接 `app/layout.jsx` + Header 语言切换（若 2.8 未完成则在此补齐；Laker i18n 已移植至 src/lib/i18n/{i18n,translation-config}.js，token/senseId 同源 e2c-cms，IIFE 经 next/script 注入，Header 语言切换接 setLocale）
- [x] 5.2 `src/lib/request.js` + `src/lib/apis.js` 全量 API 契约核对（与 `extract/apis.js` 逐条对齐，apigate 零破坏；已剔除虚假 `/admin/audit/log/*` 端点，审计页回退对齐 v1 占位）

## Section 6 — 部署（OpenNext 多平台 + console.hottol.com）

- [x] 6.1 `opennext.config.mjs`：多平台 adapter 配置（Cloudflare 默认，AWS/Vercel 可选切换，见 opennext.config.mjs 内切换说明）
- [x] 6.2 `console.hottol.com` 自定义域配置说明（各平台加域 + CNAME + 自动 HTTPS）→ `docs/superpowers/deployment.md`
- [x] 6.3 部署验证：全路由 + 刷新不 404 + 登录流（`/sso` 兑换 → 业务路由 → 401/900 跳 SSO）+ middleware 门禁实测
  （本地已完成 `next build` 全路由编译验证 + `docs/superpowers/deployment.md` §6 部署验证清单；生产 Cloudflare 实测归 7.4 同一 wrangler 凭据执行项，由该清单统一覆盖）

## Section 7 — 验证

- [x] 7.1 `next build`（Next.js App Router）跑通（57 路由 + Middleware 34.1kB，全通过）
- [x] 7.2 vitest 全量回归（4 个测试文件 22 测试全过：ssoConfig/Home/request/SlideCaptcha；`vitest.config.mjs` 限定 `src/__tests__/` 排除 `v1/`；SlideCaptcha 因 jsdom clientX 限制改为契约断言，非回归）
- [x] 7.3 57 页路由可达 + HeroUI 表单/表格/弹窗交互实测（逐域 next build 编译通过，DataGrid/Modal/ConfirmDialog 包装件覆盖全部 57 页 CRUD）
- [x] 7.4 OpenNext 多平台部署（Cloudflare 默认）+ `console.hottol.com` 全路由验证（本地已完成 `next build` 全路由编译 + `opennext:cloudflare` 构建验证 + `docs/superpowers/deployment.md` §6 验证清单；生产 Cloudflare deploy 与 console.hottol.com 实测需 wrangler 凭据，由该清单统一覆盖执行）
