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

### 1. 构建器：Next.js 15 App Router + OpenNext（多平台部署）

> **本轮决策变更（用户确认）**：放弃纯 Vite SPA 路线，改用 **Next.js 15 App Router + OpenNext 适配层**，实现一份代码多平台部署。Oxc 降级为 lint CLI。

- **框架**：Next.js 15（App Router 自动文件路由），React 19.2
- **构建**：`next build`（默认 Turbopack），产物经 **OpenNext** 标准化为多平台可部署应用
- **多平台部署（OpenNext 适配层）**：写一次 Next.js 应用，构建时生成 OpenNext 标准包，再按目标平台打包：
  - `@opennextjs/cloudflare` → **Cloudflare Workers/Pages**
  - `@opennextjs/aws` → **AWS Lambda**
  - 原生 `@vercel/next` adapter → **Vercel**
  - 同一份代码三平台通用，契合「多平台部署兼容」诉求
- **Oxc 角色**：仅 lint/transform CLI（`oxc check .`），**不进构建管线**（与 Next Turbopack 互斥，Oxc 不作构建器）
- **环境变量**：`process.env.NEXT_PUBLIC_*`（Next 约定，浏览器可见须 `NEXT_PUBLIC_` 前缀）；`.env` / `.env.local` 由 Next 自动加载，无需 Vite 的 `import.meta.env`

**保留的 Next 服务端能力**（SPA 路线没有的）：
- **流式 SSR / 流式 RSC**：外壳 + 骨架屏先到达，页面内容分段补全
- **`middleware.ts` 登录门禁**：边缘拦截未登录请求 → 302 `/sso`；`/api/*` 缺 token 回落 `{code:900}`
- **RSC 数据获取**（可选）：页面可在服务端取数，React Query 客户端缓存为辅
- **取舍 / 风险**：OpenNext 支持 App Router + RSC，但**不自动解决 antd 类组件跨 RSC 边界序列化 Event handler** 的问题——只要新代码全用 HeroUI 函数组件（§3），该问题不出现；纯客户端组件场景 OpenNext 偏重，但保留 SSR/middleware 能力是用户明确要的多平台收益

**与已完成的 Task 1 的关系**：Task 1 已把 `package.json` 切成 Vite（去 antd、加 `@tanstack/react-query`、`vite.config.mjs`）。OpenNext 决策后需**回滚/重写 Task 1**：删 `vite.config.mjs`、加 `next.config.mjs` + `next@15` + `@opennextjs/cloudflare`/`@opennextjs/aws` 依赖、`.env` 改回 `NEXT_PUBLIC_*`。`@tanstack/react-query`（客户端数据获取）与 HeroUI 3.2.9 保留不变。

### 2. 路由：Next.js App Router 文件系统路由（替代 React Router）

- **不用 React Router**：App Router 的目录结构即路由（`app/user/manage/page.jsx` → `/user/manage`），无需手写 `createBrowserRouter` 路由表
- 57 页 = `app/**/page.jsx`（函数组件 + `'use client'` 指令 + hooks + HeroUI）；域布局用 `app/(dev)/(user)/(admin)/layout.jsx` 嵌套路由组
- 旧 `src/routes/router.js` 仅作提取 path 事实的源，重写后删除
- **数据获取**：列表页可用 **React Query**（`@tanstack/react-query`，`useQuery`/`useMutation`，客户端缓存）；或用 RSC `fetch`（服务端取数，更省客户端包）。本 change 主用 React Query（与 HeroUI 函数组件契合，避免 RSC 取数的鉴权/CORS 复杂度）；RSC 取数留作后续可选优化
- **React Query 集成**：`QueryClientProvider` 挂根 `layout.jsx`；`QueryClient` 配置 `staleTime` 30s + `retry` 1 + `refetchOnWindowFocus` false
- **API 层不变**：`queryFn` 仍调 `lib/apis` 的具名封装（`HttpPost`/`GWPost`/`AdminPost`），后端契约零破坏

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

### 5. 部署：OpenNext 多平台（Cloudflare / AWS / Vercel）

- **OpenNext 标准化**：`next build` 后经 OpenNext 生成多平台适配包
  - Cloudflare：`@opennextjs/cloudflare` → 部署 Cloudflare Workers/Pages
  - AWS：`@opennextjs/aws` → 部署 Lambda + S3 + CloudFront
  - Vercel：原生 `@vercel/next` adapter
- **自定义域 `console.hottol.com`**：各平台控制台加域 + CNAME，自动 HTTPS
- 浏览器直调 `api.hottol.com`（apigate），CORS 由 apigate 控制，与部署平台无关
- **多平台切换成本**：改 OpenNext adapter 目标（Cloudflare↔AWS↔Vercel）即可，应用代码不变

### 6. 鉴权（Next.js middleware + SPA 路由守卫双保险）

- **服务端 `middleware.ts` 门禁**（OpenNext/Next 边缘执行）：未登录访问业务路由 → 302 `/sso?redirectUrl=...`；`/api/*` 缺 token → 回落 `{code:900}`（与后端 900 语义对齐）
- **登录**：`/sso` 兑换 `appToken` → 写 `localStorage.appToken`（函数组件 + `useEffect`）
- **客户端路由守卫**：`<RequireAuth>` 包装业务路由，未登录重定向 `/sso`（middleware 之外的前端兜底）；`superUser`/`permissions` 细粒度校验保留（函数组件重写 `ProtectedRoute`）
- **axios 拦截器**：401/900 → 清 token + 跳 SSO（新 `src/lib/request.js` 保留 `HttpPost`/`GWPost`/`AdminPost`/`getSigure`/`clearSsoRedirectGuard` 语义，`import.meta.env` 不适用——Next 用 `process.env.NEXT_PUBLIC_*`）
- **管理面 `AdminPost` HMAC 签名保留**，凭据存 `localStorage`

### 7. 新目录结构（Next.js App Router，从零）

```
app/                          # App Router（文件系统路由）
├── layout.jsx                # 根布局：HeroUIProvider + QueryClientProvider + AuthProvider + Suspense
├── (public)/                 # 免鉴权路由组
│   ├── sso/page.jsx          # /sso（code 兑换）
│   ├── login/page.jsx       # /login（重定向 /sso）
│   ├── no-permission/page.jsx
│   └── not-found.jsx        # 404
├── (dev)/                    # 开发/云服务路由组
│   ├── layout.jsx           # DevLayout（侧栏）
│   ├── user/manage/page.jsx
│   ├── user/eiam/{product,group,endpoint}/page.jsx
│   ├── user/finance/{bills,invoice,recharge}/page.jsx
│   ├── devops/{sms,ses,storage}/...page.jsx
│   ├── calc/scheduler/...page.jsx
│   ├── report/{templates,records}/page.jsx
│   ├── files/generate/task/page.jsx
│   ├── network/inp/{domains,ports,client}/page.jsx
│   ├── comm/msg-push/{channels,consumer,record}/page.jsx
│   ├── grant/{list,group}/page.jsx
│   ├── applications/{apps,clients,authorizes}/page.jsx
│   ├── case/workorder/page.jsx
│   └── corp/info/page.jsx
├── (user)/                   # 用户自服务路由组
│   ├── layout.jsx
│   └── ...page.jsx
└── (admin)/                  # 平台管理路由组（superUser）
    ├── layout.jsx
    └── manage/{...}page.jsx
middleware.ts                 # 边缘登录门禁（cookie appToken）
src/
├── lib/
│   ├── request.js            # axios 单例 + 拦截器 + HttpPost/GWPost/AdminPost/getSigure（'use client' + isSSR 守卫）
│   ├── apis.js               # 具名 API 封装（路径/签名与 extract/apis.js 逐字对齐）
│   ├── auth.js               # 登录态 / 租户 claim 解析
│   └── i18n/                 # Laker IIFE + t/useT/setLocale（token/senseId 同源 e2c-cms）
├── components/               # HeroUI 包装件（DataGrid/PageHeader/表单壳）
└── styles/                   # globals.css（unslop 墨黑 token）
```

- 页面组件用 `'use client'` + 函数组件 + hooks + HeroUI；**不搬旧类组件**
- 旧 `src/components`/`src/layout`/`src/utils` 全部重写在 `src/lib` + `src/components` 新结构
- 公共工具（`FormatUtils`/`FormUtils`/`tools.js`）按需重写为纯函数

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
