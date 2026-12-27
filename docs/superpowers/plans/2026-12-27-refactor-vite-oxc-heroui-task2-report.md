# Task 2 — src 地基重建（OpenNext + Next.js + HeroUI + React Query）

change: refactor-vite-oxc-heroui · task: 2（src 地基）
状态: 已完成（next build 8 路由编译通过）· commit: （待提交）

## 实现概览

按 OpenNext 决策（用户确认）落地 Next.js App Router + HeroUI + React Query 架构。
保留源事实源 `docs/superpowers/extract/`，API 契约逐字对齐，apigate 端零破坏。

## 文件清单

### src/lib/（API 层 + 登录态）
- `request.js`：axios 单例 + 请求/响应拦截器，`'use client'` + `isSSR` 守卫
  - `X-Tenant-Id` 注入（localStorage.currentTenantId 优先，claim 双读 tenant_id/merchant_id 兜底）
  - 900/401 跳 SSO + 循环跳保护（sso_redirect_guard，5 次/30s 窗口）
  - 导出 `HttpPost`（default）/ `GWPost` / `HttpPostBlob` / `AdminPost`（HMAC 签名）/ `getSigure` / `clearSsoRedirectGuard` / `decodeJwtClaims` / `getClaimTenantId` / `getUploadProps` / `BaseUrl`
  - 管理面 `AdminPost`：bizContent 非空校验 + timestamp/nonce + HMAC-SHA256（字典序 + & 连接 + hex→base64）
  - `process.env.NEXT_PUBLIC_API_URL` / `NEXT_PUBLIC_GW_API_URL` / `NEXT_PUBLIC_APP_ORIGIN`
- `apis.js`：具名 API 封装
  - 业务面 `apis` 对象：60+ 封装，路径/请求体与 `extract/apis.js` 逐条对齐（HttpPost/HttpPostBlob）
  - 管理面 `/admin/*`：全部走 `AdminPost`（HMAC 签名），路径未变（与 extract 一致），封装方式升级
- `auth.js`：`AuthProvider`/`TenantProvider` 函数组件 + `useAuth`/`useTenant` hooks
  - claim 双读：`tenant_id` 优先，`merchant_id` 兜底（apigate T7.2 平滑迁移）
  - `logout` 清 localStorage.appToken + currentTenantId
- `ssoConfig.js`：`SSO_CONFIG`（GRAPH_URL/CALLBACK_URL）+ `appendSsoCode`（仅绝对 URL 补 code）
- `cookieAuth.js`：`mirrorAppTokenToCookie` / `clearAppTokenCookie`（SSO 兑换成功镜像 cookie，供 middleware 边缘判断；鉴权源仍 localStorage）

### app/（App Router 路由组）
- `layout.jsx`：根布局，`Providers` 栈（HeroUI I18n+Toast + QueryClientProvider + AuthProvider + TenantProvider）+ 流式 Suspense
- `globals.css`：墨黑商务 design tokens（`--primary #1a1a1a`、中性灰阶、克制圆角/阴影/间距）
- `not-found.jsx`：404 兜底页（HeroUI Card + 返回首页/上一页）
- `(public)/`：免鉴权组 — layout.jsx + sso/page.jsx（SSO 兑换）+ login/page.jsx（重定向 /sso）+ no-permission/page.jsx（403）
- `(portal)/`：外层组 — layout.jsx（共享 Header 壳 + 线性布局 + Suspense）
  - `(dev)/`：内层组 — layout.jsx（开发侧栏占位）+ page.jsx（/ 首页占位）
  - `(user)/`：内层组 — layout.jsx（用户自服务占位）
- `(admin)/`：独立组 — layout.jsx（superUser 门禁）+ manage/page.jsx（管理页占位）

### src/app/providers.jsx
- `Providers`：HeroUI I18nProvider + ToastProvider + QueryClientProvider（staleTime 30s, retry 1, refetchOnWindowFocus false）+ AuthProvider + TenantProvider + Suspense

### src/components/PortalHeader.jsx
- 共享 Header 壳（HeroUI Dropdown/Avatar/Menu/Toast）：品牌区 + 语言切换入口（占位）+ 用户块 + 登出
- 客户端组件，避免跨 RSC 边界序列化

### middleware.ts
- 边缘登录门禁（cookie appToken）
- 业务路由缺 cookie → 302 `/sso?redirectUrl=...`
- `/api/*` 缺 token → 200 `{code:900}`（与 apigate 900 语义对齐）
- 公开白名单：`/sso /login /no-permission /vendor /_next /favicon /_not-found`
- matcher 按实际 URL 前缀（/user /devops /calc /manage 等）

## 构建验证

`npx next build`：
- ✓ 8 路由编译通过（`/`、`/_not-found`、`/login`、`/manage`、`/no-permission`、`/sso` + Middleware 34.1kB）
- 仅 ESLint 警告（unused vars / hook deps），无编译错误

## API 契约核对（apigate 零破坏）

- `request.js` 拦截器行为、`AdminPost` HMAC 算法、`getSigure` 字典序拼接 — 与 `extract/request.js` 逐字对齐
- `apis.js` 业务面 60+ 封装路径/请求体 — 与 `extract/apis.js` 逐条对齐
- 管理面 `/admin/*` 路径未变，封装从 HttpPost 升级为 AdminPost（HMAC 签名），apigate 端兼容
- `appendSsoCode` / `SSO_CONFIG` — 与 `extract/ssoConfig.js` 对齐

## 遗留 / 后续 task

- Task 4.x：57 页业务逻辑重写（函数组件 + hooks + HeroUI + React Query），按 8 域分批
- Task 2.8 / 5.1：Laker i18n 真实接入（token/senseId 同源 e2c-cms），Header 语言切换接 `setLocale`
- Task 3.x：unslop 设计 token + HeroUI 主题 + 高频组件映射（DataGrid/PageHeader 包装件）
- Task 6.x：OpenNext 多平台部署（Cloudflare 默认）+ console.hottol.com
