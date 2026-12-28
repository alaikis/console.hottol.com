---
change: migrate-to-nextjs-heroui
design-doc: docs/superpowers/specs/2026-12-26-migrate-to-nextjs-heroui-design.md
base-ref: d565bc05c206b281ac5196f94d719b97d45ce136
---

# Next.js 15 + HeroUI 迁移 实施计划（四路由组版）

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 HOTTOL IAM 门户从 Vite 5 SPA 迁移到 Next.js 15 App Router + React 19 + HeroUI 3.2.9 + Laker i18n，按 `(public)/(dev)/(user)/(admin)` 四个路由组 + 各自 layout 组织，保留旧实现可回滚（v1 分支 + v1/ 目录备份）。

**Architecture:** 页面以 `'use client'` re-export 现 `src/pages/**` 类组件跑通（antd 暂存），中间件做登录态门禁（cookie appToken），SSR 仅流式外壳 + 骨架屏，HeroUI 逐域替换 UI，Laker i18n 从 e2c-cms 同源接入。

**Tech Stack:** Next.js 15.5.31（Turbopack）、React 19.2.8、@heroui/react 3.2.9、oxc 1.0.1（仅 lint/transform）、vitest（存量测试）

## 路由组结构（方案 B：四组 + 各自 layout）

```
app/
  layout.jsx                     # 根：html/body + HeroUIProvider + I18nProvider + 全局 CSS
  not-found.jsx                  # 404
  (public)/                      # 免鉴权，PublicLayout（最小 Header，无侧栏）
    layout.jsx
    sso/page.jsx                 # /sso
    login/page.jsx               # /login
    no-permission/page.jsx       # /no-permission
    no-permission/... 
  (dev)/                         # 开发/云服务系统，DevLayout（侧栏 + 技术导航）
    layout.jsx                   # DevLayout：侧栏 + Header
    page.jsx                     # / 首页（Home）
    user/...                     # /user/*（IAM + eiam + finance）
    devops/...                   # /devops/*（sms/ses/storage）
    calc/...                     # /calc/*（scheduler + backup）
    report/...                   # /report/*
    files/generate/task          # /files/generate/task
    network/inp/...              # /network/inp/*
    comm/msg-push/...            # /comm/msg-push/*
    grant/...                    # /grant/*
    applications/...             # /applications/*
    case/workorder               # /case/workorder
    corp/info                    # /corp/info
  (user)/                        # 用户自服务，UserLayout（商务简洁，顶部导航）
    layout.jsx                   # UserLayout
    order/...                    # /order/*（Self/Order）
    finance/...                  # /finance/*（Self/Finance）
    corp/...                     # /corp/*（Self/corp，注意与 (dev)/corp/info 区分）
  (admin)/                       # 平台管理，AdminLayout（管理后台，superUser 门禁）
    layout.jsx                   # AdminLayout
    manage/...                   # /manage/*（13 页 + 审计占位）
middleware.ts                    # 边缘登录门禁（cookie appToken），matcher 按组前缀
```

> 路由组是**并列命名空间**：`(public)`/`(dev)`/`(user)`/`(admin)` 目录名不参与 URL。各组的 URL 前缀（如 `/user`、`/devops`）由子目录决定。`/corp` 在 `(dev)` 和 `(user)` 组下分别承载 `corp/info`（dev 侧企业信息服务）与 Self/corp（用户自服务），实际以 `src/routes/router.js` 映射表为准，冲突时以 dev 组优先、user 组用 `/self/corp/*` 前缀（实施时按映射表定夺）。

## Global Constraints

- 向后兼容硬约束：存量 `var` / 类组件 / `HttpPost` 调用风格不改写；`localStorage.appToken` 鉴权源不变（cookie 仅用于中间件边缘判断）
- 登录态双写 claim（`tenant_id` 优先 `merchant_id` 兜底）保留
- oxc 仅作独立 CLI（lint/transform），不进 Next 构建管线
- 数据获取仍 `componentDidMount`，不做全量服务端数据改造
- antd 6 + React 19 共存期：页面先 re-export，HeroUI 逐域替换，两 UI 库并行
- i18n token 与 e2c-cms 同源，不改 e2c-cms 仓库
- 新增依赖走 pnpm

---

## Task 1: 工程骨架收口（Task 1.6 + 1.7）— 已完成

- [x] 1.6 package.json scripts 切 next（dev/build/start/lint=test oxc + check-icons + test/test:run vitest）
- [x] 1.7 删除 index.html、vite.config.mjs、src/index.jsx、ssr/、src/ssr/；tsconfig 已删；保留 v1/ 备份
- [x] CRA jest 块已从 package.json 移除（vitest 为现行运行器）

## Task 2: 根布局与路由组 layout（Task 2.1–2.3）

**Files:**
- Create: `app/layout.jsx`、`app/not-found.jsx`
- Create: `app/(public)/layout.jsx` + sso/login/no-permission 页
- Create: `app/(dev)/layout.jsx`、`app/(user)/layout.jsx`、`app/(admin)/layout.jsx`
- Test: 构建验证

- [ ] Step 1: `app/layout.jsx`（html/body + HeroUIProvider + I18nProvider + globals.css）
- [ ] Step 2: `app/(public)/layout.jsx` PublicLayout（最小 Header，无侧栏）
- [ ] Step 3: `app/(dev)/layout.jsx` DevLayout（侧栏 + Header + 流式 Suspense 边界）
- [ ] Step 4: `app/(user)/layout.jsx` UserLayout（顶部商务导航 + Suspense）
- [ ] Step 5: `app/(admin)/layout.jsx` AdminLayout（管理后台侧栏 + superUser 占位门禁 + Suspense）
- [ ] Step 6: `app/not-found.jsx`（404）+ `(public)/no-permission`（403）
- [ ] Step 7: 勾选 tasks.md 2.1–2.3

## Task 3: 登录鉴权中间件（Task 3.1–3.3）

- [ ] Step 1: `src/utils/cookieAuth.js`（writeAppTokenCookie / clearAppTokenCookie）
- [ ] Step 2: SSO.js 兑换成功处调 writeAppTokenCookie
- [ ] Step 3: `middleware.ts`（cookie 门禁；`/api/*` 回落 `{code:900}`；matcher 按 `(dev)/(user)/(admin)` 业务前缀）
- [ ] Step 4: 勾选 tasks.md 3.1–3.3

## Task 4: 页面全量迁移（Task 4.2–4.10）

- [ ] Step 1: 公开页 re-export（(public)/sso、login、no-permission）
- [ ] Step 2: (dev) 域 — user/* + devops/* + calc/* + report/* + files/generate/task
- [ ] Step 3: (dev) 域 — network/inp/* + comm/msg-push/* + grant/* + applications/* + case/workorder + corp/info
- [ ] Step 4: (user) 域 — order/* + finance/* + corp/*
- [ ] Step 5: (admin) 域 — manage/*（13 页 + 审计占位）
- [ ] Step 6: 6 个嵌套布局改 Next 嵌套 layout.jsx
- [ ] Step 7: Layout.js 去 RouterProvider/history + ProtectedRoute 改 usePathname
- [ ] Step 8: 勾选 tasks.md 4.2–4.10

## Task 5: 壳层改造（并入 Task 4 Step 7）

- [ ] Step 1: 勾选 tasks.md 5.1/5.2

## Task 6: HeroUI + unslop 设计体系

- [ ] Step 1: unslop token 落地（spacing/type/color/elevation 对齐墨黑商务）
- [ ] Step 2: 各 layout 壳层组件（Header/侧栏/用户块）改 HeroUI
- [ ] Step 3: 业务页 antd→HeroUI 按域分批
- [ ] Step 4: 勾选 tasks.md 6.1–6.3

## Task 7: 多语言 Laker

- [ ] Step 1: 从 e2c-cms 拷贝 Laker IIFE + i18n 封装（token/senseId 同源）
- [ ] Step 2: I18nProvider 接 app/layout.jsx
- [ ] Step 3: Header 语言切换入口
- [ ] Step 4: 勾选 tasks.md 7.1–7.3

## Task 8: 后端 API 封装收口

- [ ] Step 1: request.js 收口为 Next 客户端模块（保留 HttpPost/GWPost/AdminPost）
- [ ] Step 2: （可选）app/api/* 服务端代理
- [ ] Step 3: 勾选 tasks.md 8.1

## Task 9: 验证与交付

- [ ] Step 1: next build 全路由编译通过
- [ ] Step 2: vitest 存量测试全量回归（jsdom）
- [ ] Step 3: 流式 SSR 实测（curl 首屏 HTML 分段）
- [ ] Step 4: 实现 Review 窗口通过后，按 commit-convention 执行一次最终 build 提交（issue_id=null 时改动留工作区）
- [ ] Step 5: 勾选 tasks.md 9.1–9.4

## 提交策略

完成所有 task、实现 Review 窗口通过后，按 `impetus/reference/commit-convention.md` 执行一次最终 build 提交。
