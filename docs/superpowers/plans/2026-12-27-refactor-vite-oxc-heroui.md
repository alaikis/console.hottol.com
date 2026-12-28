---
archived-with: 2026-12-28-refactor-vite-oxc-heroui
status: final
---
# refactor-vite-oxc-heroui 实施计划（Phase 1：基础设施 + 首批域）

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 从零重建 `src/`（Vite + Oxc + React 19 + HeroUI + React Query），交付「可跑通的地基 + 公开页 + /user 域」，57 页全量重写的第 1 批。

**Architecture:** `src/main.jsx` 入口挂 Providers（HeroUI + React Query + Auth/Tenant）+ `createBrowserRouter`；`src/lib/` 重写 request/apis/auth（API 契约与 `extract/` 逐字对齐）；页面全部函数组件 + hooks + HeroUI；数据获取 React Query。

**Tech Stack:** Vite 5.4 + Oxc(lint CLI) + React 19.2 + HeroUI 3.2.9 + @tanstack/react-query + react-router-dom 7 + axios + vitest

## Global Constraints

- 保留 `docs/superpowers/extract/` 为唯一事实源：路由 path、API 路径/请求体/响应信封/鉴权方式（AppToken/AdminPost HMAC/X-Tenant-Id/claim 双读）逐字对齐，apigate 端零破坏
- `import.meta.env.VITE_*`（Vite 约定），`.env.development`/`.env.production` 已是 `VITE_*`
- 不引 antd；HeroUI 唯一 UI 库；命令式提示用 HeroUI Toast
- 登录态源 `localStorage.appToken`；租户 claim `tenant_id` 优先 `merchant_id` 兜底；`X-Tenant-Id` 头保留
- 注释用中文；类组件/`var`/`componentDidMount` 旧写法禁止再出现
- Oxc 仅作 lint/transform CLI（`oxc check .`），不进 Vite 构建管线

## File Structure（本 Phase 新建）

```
src/
  main.jsx                  # 入口：createRoot + Providers + RouterProvider
  app/
    App.jsx                 # 根：布局 + Suspense + <Outlet/> 路由出口
    routes.jsx              # createBrowserRouter 路由表（57 页 path，首批填公开页+/user，余占位）
    providers.jsx           # HeroUI(I18n+Toast) + QueryClientProvider + AuthProvider + TenantProvider
  layouts/
    PortalLayout.jsx        # HeroUI Header + 侧栏 Menu + <Outlet/>
    dev/UserLayout.jsx 等   # 域子布局（本 Phase 先 PortalLayout）
  lib/
    request.js              # axios 单例 + 拦截器 + HttpPost/GWPost/AdminPost/decodeJwtClaims/getClaimTenantId/clearSsoRedirectGuard
    apis.js                 # 具名 API 封装（按 extract/apis.js 清单）
    auth.js                 # useAuth/useTenant hooks + Provider 逻辑
  pages/
    SSO.jsx  NoPermission.jsx  NotFound.jsx  Home.jsx
    user/ ...               # /user 域首批
  styles/
    globals.css             # unslop 墨黑 token
```

---

## Task 1: 工程基线（Vite + Oxc + 依赖）

**Files:**
- Modify: `package.json`（移除 antd 三件套，新增 `@tanstack/react-query`）
- Create: `vite.config.mjs`
- Test: `pnpm dev` 可起

- [ ] Step 1: `package.json` 移除 `antd`/`@ant-design/icons`/`@ant-design/pro-layout`；新增 `@tanstack/react-query`（`^5`）；`scripts` 加 `"lint": "oxc check ."`
- [ ] Step 2: 写 `vite.config.mjs`：`@vitejs/plugin-react` + resolve alias `@`→`./src` + server.proxy `/api`→`http://127.0.0.1:6688`
- [ ] Step 3: `pnpm install` 同步 lockfile；`pnpm dev` 启动不报错
- [ ] Step 4: 勾选 tasks.md 0.5/1.1/1.2/1.3/1.4

## Task 2: src 地基（main + providers + lib/request + lib/apis + lib/auth + 路由表 + PortalLayout + globals）

**Files:**
- Create: `src/main.jsx`、`src/app/providers.jsx`、`src/app/routes.jsx`、`src/lib/request.js`、`src/lib/apis.js`、`src/lib/auth.js`、`src/layouts/PortalLayout.jsx`、`src/styles/globals.css`
- Test: vitest 冒烟（`lib/request` 拦截器 + `lib/apis` 导出签名）

- [ ] Step 1: 写 `lib/request.js`（axios 单例 + 请求/响应拦截器，逐字对齐 `extract/request.js`：`X-Tenant-Id` 注入、900/401 跳 SSO、`sso_redirect_guard` 循环保护、`AdminPost` HMAC `getSigure`、`clearSsoRedirectGuard`；`import.meta.env.VITE_*`；导出 `default HttpPost` + `{GWAPI,HttpPostBlob,AdminPost,getSigure,clearSsoRedirectGuard,decodeJwtClaims,getClaimTenantId,getUploadProps}`）
- [ ] Step 2: 写 `lib/apis.js`（按 `extract/apis.js` 649 行清单逐条对齐具名封装，路径/请求体/鉴方式不变）
- [ ] Step 3: 写 `lib/auth.js`（`AuthProvider`/`TenantProvider` 函数组件 + `useAuth`/`useTenant` hooks，读 `localStorage.appToken` + claim 双读）
- [ ] Step 4: 写 `app/providers.jsx`（`HeroUIProvider`(I18n+Toast) + `QueryClientProvider`(staleTime 30s, retry 1, refetchOnWindowFocus false) + `AuthProvider`/`TenantProvider`）
- [ ] Step 5: 写 `app/routes.jsx`（`createBrowserRouter` 57 页 path 对齐 `extract/routes.js`；首批公开页+/user 填真实组件，余指向占位 `<NotFound/>`；`/sso` 公开、业务路由包 `<RequireAuth>`）
- [ ] Step 6: 写 `layouts/PortalLayout.jsx`（HeroUI Header + 侧栏 `<Menu>` + `<Outlet/>`）+ `styles/globals.css`（墨黑 unslop token）
- [ ] Step 7: 写 `main.jsx`（`createRoot` + `providers` + `RouterProvider`）
- [ ] Step 8: vitest 冒烟：`lib/request` 导出 + `lib/apis` 各封装存在 + `routes.jsx` 可 import；`pnpm build` 跑通
- [ ] Step 9: 勾选 tasks.md 1.5/1.6/2.1/2.2/2.4/2.6

## Task 3: 公开页重写（/sso、/login、/no-permission、404、/）

**Files:**
- Create: `src/pages/SSO.jsx`、`src/pages/NoPermission.jsx`、`src/pages/NotFound.jsx`、`src/pages/Home.jsx`
- Test: `src/__tests__/SSO.test.jsx`、`Home.test.jsx`（jsdom + React Query mock）

- [ ] Step 1: `SSO.jsx`：函数组件 + `useEffect` 读 `useSearchParams().get('code')` 兑换（逐行对齐 `extract` SSO 兑换 + `appendSsoCode` + `clearSsoRedirectGuard` + `SlideCaptcha` 校验分支），HeroUI 表单
- [ ] Step 2: `Home.jsx`：`useQuery` 拉服务导航/新闻/通知（HeroUI Card/Grid）
- [ ] Step 3: `NoPermission.jsx`（403）+ `NotFound.jsx`（404，HeroUI + `next/link` 等价 `<Link>`）
- [ ] Step 4: vitest：SSO 兑换成功/失败/SlideCaptcha 拦截 + Home 渲染 + 404 兜底
- [ ] Step 5: `pnpm dev` 实测 `/sso`、`/`、404 可达；勾选 tasks.md 4.1

## Task 4: /user 域重写（IAM Users + eiam product/group/endpoint + finance bills/invoice/recharge）

**Files:**
- Create: `src/pages/user/Users.jsx`、`EIamProduct.jsx`、`EIamGroup.jsx`、`EIamEndpoint.jsx`、`FinanceBills.jsx`、`FinanceInvoice.jsx`、`FinanceRecharge.jsx`
- Test: `src/__tests__/user.*.test.jsx`

- [ ] Step 1: `Users.jsx`：`useQuery` 拉 `iam/userlist`（HeroUI Table + 分页 + 搜索），操作列 HeroUI Button
- [ ] Step 2: `EIamProduct/Group/Endpoint`：`useQuery` + `useMutation`（表单 HeroUI `Form` 受控 + `Modal` 增删改）
- [ ] Step 3: `FinanceBills/Invoice/Recharge`：账单列表 + 发票 + 在线充值（`useParams` 取 orderId）
- [ ] Step 4: 路由表 `/user/*` 指向新组件
- [ ] Step 5: vitest 各页渲染 + query/mutation mock；`pnpm dev` 实测；勾选 tasks.md 4.2

## Task 5: 实现 Review 窗口 + 最终 build 提交

- [ ] Step 1: 全量 `pnpm build` + `pnpm test` 通过
- [ ] Step 2: `git diff --stat 300ec7d...HEAD` 展示摘要，decision-point 确认实现符合预期
- [ ] Step 3: 按 `impetus/reference/commit-convention.md` 执行一次 change 级 build 提交（issue_id=null → 改动留工作区由用户处理，不自动提交）

## 提交策略

本 Phase 完成、实现 Review 窗口通过后，按 `impetus/reference/commit-convention.md` 执行一次最终 build 提交（不 per-task 提交）。

## 后续 Phase（另开 plan，本轮不实施）

- Phase 2：`/devops/*`（sms/ses/storage）
- Phase 3：`/calc/*` + `/report/*` + `/files/generate/task`
- Phase 4：`/network/inp/*` + `/comm/msg-push/*`
- Phase 5：`/grant/*` + `/applications/*`
- Phase 6：`/manage/*`（13 页）
- Phase 7：`/case/workorder` + `/corp/info` + Vercel 部署（`vercel.json` + `console.hottol.com`）

> 57 页全量重写规模大，按域拆 7 个 Phase 独立实施；本计划（Phase 1）交付可验证地基 + 公开页 + /user 域，作为后续各 Phase 的模板与依赖。
