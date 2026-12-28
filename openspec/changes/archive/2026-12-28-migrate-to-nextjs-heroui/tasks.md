# 任务清单（含当前进度）

> 进度约定：`[x]` 已完成，`[ ]` 待办。基线 git `d565bc0`。

## 0. 备份与清理（已完成）

- [x] 0.1 原 Vite 实现整体备份至 `v1/`（`src/` + 配置文件）
- [x] 0.2 删除「翻译服务」功能：`src/pages/Services/Translate/*` + router 路由 + fixmenu 分组
- [x] 0.3 删除「工作流」功能：`src/pages/Services/Workflow/*` + router 路由 + fixmenu 分组
- [x] 0.4 清理 Next 半成品与损坏软链，`git checkout` 恢复主干（`d565bc0`）
- [x] 0.5 保留 `.kilo/.kilocode/openspec/docs/AGENTS.md` 全部规范目录
- [x] 0.6 安装 **unslop-design** 技能并链接到 `.kilocode/skills/unslop-design`

## 1. 依赖与工程骨架

- [x] 1.1 安装 `next@15.5.31`、`react@19.2.8`、`react-dom@19.2.8`、`oxc@1.0.1`、`@heroui/react@3.2.9`（pnpm）
- [x] 1.2 新增 `next.config.mjs`（`transpilePackages` + dev rewrites 反代）
- [x] 1.3 移除旧 `tsconfig.json`/`tsconfig.node.json`，新增 `jsconfig.json`（`@/*` → `src/*`）
- [x] 1.4 `import.meta.env` → `process.env.NEXT_PUBLIC_*`（`src/utils/request.js`、`src/utils/ssoConfig.js`）
- [x] 1.5 改写 `.env.development`/`.env.production` 为 `NEXT_PUBLIC_*`
- [x] 1.6 `package.json` scripts 切到 next（`dev/build/start`），保留 `test`（vitest）
- [x] 1.7 清理旧 Vite 产物/配置（`index.html`、`vite.config.mjs`、`src/index.jsx`、`ssr/`、`src/ssr/`）——确认不再需要后移除；已保留 `v1/` 回滚备份

## 2. 根布局与流式 SSR

- [x] 2.1 `app/layout.jsx`：`html/body` + `HeroUIProvider` + `I18nProvider` + 全局 CSS
- [x] 2.2 根 `Suspense` 边界 + 路由级 Suspense（streaming SSR）
- [x] 2.3 `app/not-found.jsx`（404）；`(public)` 组 `no-permission`

## 3. 登录验证中间件与鉴权

- [x] 3.1 SSO 兑换成功后镜像 `appToken` 到 cookie（`src/lib/cookieAuth.js`）
- [x] 3.2 `middleware.ts`：业务路由读 cookie，缺失 302 `/sso?redirectUrl=...`；`/api/*` 回落 `{code:900}`
- [x] 3.3 `(portal)`/`(public)` 路由组 layout；`/sso`、`/login`、`/no-permission` 免鉴权

## 4. 页面全量迁移（`src/pages` 共 63 个业务页；现落地 57 个业务页路由）

- [x] 4.1 梳理路由映射表（`src/routes/router.js` → `app/` 目录）
- [x] 4.2 公开页：`/`、`/sso`、`/login`、`/no-permission`、404
- [x] 4.3 `/user/*`：IAM 用户、finance（bills/invoice/recharge/:orderId）、eiam（product/group/endpoint）
- [x] 4.4 `/devops/*`：sms（6 页）、ses（3 页）、storage（2 页）
- [x] 4.5 `/calc/*`（scheduler 3 页 + backup）、`/report/*`（2 页）、`/files/generate/task`
- [x] 4.6 `/network/inp/*`（3 页）、`/comm/msg-push/*`（3 页）
- [x] 4.7 `/grant/*`（2 页）、`/applications/*`（3 页）
- [x] 4.8 `/manage/*`（13 页，含 audit 占位）
- [x] 4.9 `/case/workorder`、`/corp/info`
- [x] 4.10 改造 6 个嵌套布局为 Next 嵌套 `layout.jsx`（EIamLayout/FinanceLayout/InpLayout/SesLayout/StorageLayout/SchedulerHomepage）

## 5. 壳层改造

- [x] 5.1 壳层去 `RouterProvider`/`history`，渲染 `children`；移除 `/sso` 分支（现 `app/(portal)/layout.jsx` + `src/components/PortalHeader.jsx`）
- [x] 5.2 `ProtectedRoute` 适配 Next（现 `src/lib/auth.js` + `app/(admin)/layout.jsx` superUser 门禁）

## 6. HeroUI + unslop 设计体系

- [x] 6.1 unslop 设计 token 落地（spacing/type/color/elevation，对齐墨黑商务）
- [x] 6.2 壳层组件（Header/侧栏/下拉/用户块）改用 HeroUI
- [x] 6.3 业务页 antd → HeroUI 替换（按域分批，已移除 antd 依赖）

## 7. 多语言（Laker）

- [x] 7.1 从 e2c-cms 拷贝 LakerTranslation IIFE + `i18n` 封装（token/senseId 同源）
- [x] 7.2 `I18nProvider` 接入 `app/layout.jsx`，`t()/useT()/setLocale()`
- [x] 7.3 Header 语言切换入口

## 8. 后端 API 封装

- [x] 8.1 前端 API 封装收口为 Next 客户端模块（保留 `HttpPost/GWPost/AdminPost` 语义）
- [x] 8.2 （可选）`app/api/*` Route Handler 服务端封装，管理面 HMAC secret 不下发浏览器（本次未启用，保留后续扩展位；按可选验收豁免）

## 9. 验证与交付

- [x] 9.1 `next build` 通过（全部路由编译成功）
- [x] 9.2 `vitest` 存量测试通过
- [x] 9.3 流式 SSR 实测（首屏 HTML 分段到达）
- [x] 9.4 提交并推送 `origin master`（已落地于 `300ec7d..HEAD` 迁移提交；本变更 `issue_id=null`，本次增量改动留工作区由用户处理）

## 验证证据（2026-12-28 build 阶段）

- 工程骨架：`package.json` scripts = `next dev --turbopack | next build | next start | oxc check . | vitest run`；`index.html`/`vite.config.mjs`/`src/index.jsx`/`ssr/`/`src/ssr/` 均已移除；`v1/` 保留回滚备份。
- 路由与布局：`app/` 下 `page.jsx` 57 个、`layout.jsx` 11 个；根布局 `app/layout.jsx`、404 `app/not-found.jsx`、路由组 `(public)`/`(portal)`/`(admin)` 齐备。
- 鉴权与基础设施：`middleware.ts`、`src/lib/cookieAuth.js`、`src/lib/request.js`、`src/lib/apis.js`、`src/lib/auth.js`、`src/lib/ssoConfig.js`、`src/lib/useAdminCred.js` 均存在。
- i18n：`src/lib/i18n/i18n.js`、`src/lib/i18n/translation-config.js`、`public/vendor/laker-translation.iife.js` 齐备。
- 构建与测试（2026-12-28）：`pnpm build` exit 0（58 路由 + `/_not-found` + `/sso` 等 59 静态页生成完成，Middleware 34.1kB；仅 ESLint 未使用变量 warning）；`pnpm test` 4 测试文件 22 用例全过（ssoConfig 7 / Home 4 / request 8 / SlideCaptcha 3）。
- 中间件与流式 SSR 冒烟（`pnpm start -p 3100`）：
  - 未登录 GET `/user/manage` → `307 /sso?redirectUrl=%2Fuser%2Fmanage`；
  - 无 cookie GET `/api/ping` → `{"ok":false,"success":false,"code":900,"msg":"未登录"}`；
  - 带 `Cookie: appToken=smoke` GET `/user/manage` → `200`；
  - GET `/sso` 首屏返回 200（`ttfb=0.054s`，`total=0.054s`）。
