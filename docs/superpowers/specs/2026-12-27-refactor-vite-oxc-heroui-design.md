---
impetus_change: refactor-vite-oxc-heroui
role: technical-design
canonical_spec: openspec
archived-with: 2026-12-28-refactor-vite-oxc-heroui
status: final
---

# Design: refactor-vite-oxc-heroui

## 高层架构决策

### 0. 彻底重写策略（本轮新增）

**清空 `src/` 从零开始**——保留"功能清单 + 路由表 + API 契约"三样事实，其余全部重写：

- `rm -rf src` 后重建目录结构（见 §7）
- 保留源 = 从现有代码提取的事实清单（重写前一次性抽取，作为 design 附件）：
  1. **功能清单**：57 页 × 路由 × 页面功能描述（每页干什么、有哪些 CRUD/表单/弹窗）
  2. **路由表**：`src/routes/router.js` 的 path → 页面映射（重写后仍是 react-router 7 数组）
  3. **API 契约**：`src/utils/apis.js` 的具名封装 + `request.js` 的 `HttpPost`/`GWPost`/`AdminPost`/`getSigure` 签名语义（请求路径 / 请求体 / 响应信封 / 鉴权方式**逐字不变**，apigate 端零破坏）
- 不保留的旧代码：类组件写法、`var`、`componentDidMount` 数据获取、`window.location` 跳转、antd 用法、`style.css` 旧全局样式——全部从零写
- **硬约束**（apigate 协作 §7）：API 路径 / 请求体 / 响应信封 / 鉴权（AppToken、AdminPost HMAC、X-Tenant-Id）零破坏；登录态双写 claim（`tenant_id` 优先 `merchant_id` 兜底）保留
- 回滚：`v1/` 干净 Vite 快照（远程 `v1` 分支 = d565bc0）

### 1. 构建器：Vite + Oxc（纯 SPA，无 SSR）

- **构建**：`vite build`（Rollup-based，`@vitejs/plugin-react` 处理 JSX 自动运行时）
- **Oxc 角色**：lint + transform CLI（`oxc check .` / `oxc` 转译加速 dev），**不进构建管线**（Vite 是唯一构建器）
- **纯 SPA**：无服务端、无中间件、无边缘计算。静态产物（`dist/`）由 Vercel 托管
- 环境变量：`VITE_*` 前缀（Vite 约定），`.env.development` / `.env.production` 已改回 `VITE_*`

**取舍**：放弃 Next.js 的流式 SSR / App Router / middleware 登录门禁。SPA 固有特性——登录鉴权改为前端路由守卫（未登录重定向 `/sso`）+ axios 拦截器（401/900 → 跳 SSO），功能等价但少了服务端边缘拦截一层。

### 2. 路由：React Router 7（重写为函数组件路由表）

- 保留 `react-router-dom` 7（`createBrowserRouter`），**不引入 Next 文件系统路由**
- 新 `src/routes/index.jsx`：路由表重写（path 不变，element 全部指向新函数组件）；旧 `router.js` 仅作提取事实的源，重写后删除
- 57 页全部**函数组件 + hooks**，按域分批（§6）；**数据获取用 React Query**（`@tanstack/react-query`，`useQuery`/`useMutation`）；不引 SWR
- 登录态 / 租户 / 菜单：原 Context（`globalData.js`）重写为 React Context 函数组件版（保留语义，去掉类组件）

**React Query 集成（用户确认）：**
- 新增依赖 `@tanstack/react-query`（pnpm）；`src/main.jsx` 入口 `QueryClientProvider` 包裹
- `QueryClient` 配置：`staleTime`（默认列表数据 30s 缓存，减少重复拉取）+ `retry: 1` + `refetchOnWindowFocus: false`（管理控制台不需要聚焦自动刷新）
- 列表页：`useQuery({ queryKey, queryFn: () => apis.xxx(params) })` 替代旧 `useEffect` 手动拉取 + `loading/tableData` 状态
- 表单提交：`useMutation({ mutationFn, onSuccess/invalidateQueries })` 替代旧 `onFinish` 回调 + `setTimeout` 刷新
- 分页：`useInfiniteQuery`（滚动/翻页追加）或 `useQuery` 按页码 key 缓存
- **API 层不变**：React Query 的 `queryFn` 仍调 `lib/apis` 的具名封装（`HttpPost`/`GWPost`/`AdminPost`），后端契约零破坏

### 3. UI 库：HeroUI 为唯一 UI 库（antd 直接移除，57 页全部重新实现）

- **彻底重写，无过渡期共存**：`antd` / `@ant-design/icons` / `@ant-design/pro-layout` 从依赖移除，**57 个旧页全部从零重新实现**为函数组件 + hooks + HeroUI 原生 API（不 re-export 旧组件、不复用旧类组件、不保留任何 antd 用法）
- `package.json` 移除 antd 三件套；`src/main.jsx` 不引 `antd/dist/reset.css`
- HeroUI 3.2.9 无顶层 `HeroUIProvider`，用 `I18nProvider` + `ToastProvider` 包裹
- 每页重写 = 读取 `extract/features.md` 该页功能事实 → 全新写函数组件（HeroUI `Button`/`Input`/`Select`/`Modal`/`Tag`/`Table`/`Form`/`Toast`）+ React Query 数据获取 + vitest 断言
- **代价**：57 页 UI 全按 HeroUI API 写，无 antd 回退路径；视觉以墨黑商务 token 为准（§4）；工作量最大但最彻底

### 4. 设计体系：unslop token 落地

- 全局 CSS 重写：墨黑商务体系（`--primary #1a1a1a` 主色、中性灰阶、克制圆角/阴影/间距），替代旧 `style.css` + `design-tokens.css` 的 antd 覆盖块
- unslop 原则：去装饰性渐变/发光/噪声 badge、统一 spacing/type/color 角色、Header 线性布局
- 写 `.unslop/context.md` 记录 token 落地决策
- HeroUI 主题：`createTheme` 覆盖 primary 为墨黑（与旧 `design-tokens.css` 的 antd 覆盖一致：主按钮墨黑实底）

### 5. 部署：Vercel + console.hottol.com

- `vercel.json`：`buildCommand`（`pnpm build`）、`outputDirectory`（`dist`）、SPA fallback（`/(.*)` → `/index.html`，`/user/manage` 刷新不 404）
- 自定义域 `console.hottol.com`：Vercel 控制台加域 + CNAME，自动 HTTPS
- 浏览器直调 `api.hottol.com`（apigate），CORS 由 apigate 控制，与部署平台无关

### 6. 鉴权（SPA）

- 登录：`/sso` 兑换 `appToken` → 写 `localStorage.appToken`（函数组件 + `useEffect`）
- 路由守卫：`<RequireAuth>` 包装业务路由，未登录重定向 `/sso?redirectUrl=...`；`superUser`/`permissions` 细粒度校验保留（函数组件重写 `ProtectedRoute`）
- axios 拦截器：401/900 → 清 token + 跳 SSO（新 `src/lib/request.js` 保留 `HttpPost`/`GWPost`/`AdminPost`/`getSigure`/`clearSsoRedirectGuard` 语义，`import.meta.env.VITE_*`）
- 管理面 `AdminPost` HMAC 签名保留，凭据存 `localStorage`

### 7. 新 `src/` 目录结构（从零）

```
src/
├── main.jsx            # 入口：createRoot + Provider(HeroUI/I18n/Auth) + RouterProvider
├── app/
│   ├── App.jsx         # 根组件：路由 + 布局 + Suspense
│   ├── routes.jsx      # createBrowserRouter 路由表（57 页 path 不变）
│   └── providers.jsx   # HeroUIProvider(I18n+Toast) / AuthProvider / TenantProvider
├── layouts/
│   ├── PortalLayout.jsx  # 壳层：HeroUI Header + 侧栏 + <Outlet/>
│   ├── dev/ user/ admin/ # 域子布局（侧栏差异）
├── pages/              # 57 页函数组件（按域目录，与旧 src/pages 域结构对齐）
├── lib/
│   ├── request.js      # axios 单例 + 拦截器 + HttpPost/GWPost/AdminPost/getSigure
│   ├── apis.js         # 具名 API 封装（路径/签名与旧 apis.js 逐字对齐）
│   ├── auth.js         # 登录态 / 租户 claim 解析（decodeJwtClaims/getClaimTenantId）
│   └── i18n/           # Laker IIFE + t/useT/setLocale（token/senseId 同源 e2c-cms）
├── components/         # HeroUI 包装件（DataGrid/PageHeader/表单壳等复用件）
└── styles/             # globals.css（unslop 墨黑 token）
```

- 旧的 `src/components`/`src/layout`/`src/utils`/`src/__tests__` 全部重写在上述新结构中（测试按新组件重写，断言对齐）
- 公共工具（`FormatUtils`/`FormUtils`/`tools.js`）按需重写为纯函数，不搬类组件

## 数据流

```
浏览器 ── 登录 ──▶ graph.hottol.com/sign (OAuth2)
  ◀── code 回跳 ──▶ /sso (公开页，函数组件)
      兑换 appToken → localStorage + TenantProvider
业务路由 ── RequireAuth ──▶ 未登录 → /sso?redirectUrl=...
      已登录 → PortalLayout（HeroUI Header/侧栏）+ 域页面（函数组件 + HeroUI）
页面 useEffect ──▶ HttpPost/GWPost/AdminPost ──▶ apigate（API 契约逐字不变）
      401/900 → 跳 SSO 重登
部署：Vercel 托管 dist/ + SPA fallback + console.hottol.com
```

## 测试策略

- 每页重新实现 = 新函数组件 + HeroUI + React Query，按域写 vitest（jsdom）：渲染 + 交互 + API mock + React Query query/mutation 断言
- 存量 `src/__tests__/` 9 个测试文件（src/ 已清空）按新组件重新实现（fixmenu/icons/request/ssoConfig/SSO/ProtectedRoute 语义保留，断言更新）
- React Query：`QueryClientProvider` + `waitFor` 断言 query 数据 / mutation 成功
- 每域重写后 `pnpm dev` 实测该域页面可达 + HeroUI 表单/表格/弹窗交互
- Vercel 部署后 `console.hottol.com` 全路由 + 刷新不 404 + 登录流

## 边界与约束

- **API 契约零破坏**（apigate 端不变）：路径 / 请求体 `{key, bizContent}` / 响应信封 `{code:200,data,...}` / 鉴权四路（AppToken、AdminPost HMAC、开发者 key、OAuth2）逐字保留；`X-Tenant-Id` 头保留；claim 双写读取保留
- **antd 直接移除**：重写即 HeroUI，无过渡期共存（用户确认彻底重构）
- **纯 SPA 限制**：无服务端登录门禁，未登录直访业务路由靠前端路由守卫兜底（功能等价，少一层边缘拦截）
- **回滚**：`v1/` 干净 Vite 快照（远程 `v1` 分支）

## 分批顺序（57 页，按域）

1. 基础设施（`lib/request` + `lib/apis` + 路由表 + Provider + 壳层）→ 2. 公开页（4）→ 3. `/user/*`（IAM+finance+eiam）→ 4. `/devops/*`（sms/ses/storage）→ 5. `/calc/*`+`/report/*`+`/files/generate/task` → 6. `/network/inp/*`+`/comm/msg-push/*` → 7. `/grant/*`+`/applications/*` → 8. `/manage/*`（13）→ 9. `/case/workorder`+`/corp/info`
