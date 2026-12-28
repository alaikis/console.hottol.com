---
change: migrate-to-nextjs-heroui
design-doc: docs/superpowers/specs/2026-12-28-migrate-to-nextjs-heroui-design.md
base-ref: 300ec7d628d0568d326615ee8ab626236831d0b7
archived-with: 2026-12-28-migrate-to-nextjs-heroui
---

# Next.js 15 + HeroUI 迁移收口验证 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 对已落地的 `migrate-to-nextjs-heroui` 迁移实现（Next.js 15 App Router + React 19 + HeroUI + Laker i18n）逐项对账 `tasks.md`，完成构建/测试/SSR 冒烟验证并关闭 build 阶段。

**Architecture:** 实现已在 `300ec7d..HEAD` 落地（app/ 路由组 + middleware + src/lib + 57 页函数组件 + HeroUI/Laker）。本轮不改业务逻辑，只做任务对账、验证证据采集与 Review 收口；任何空缺陷按 systematic-debugging 另行定位修复。

**Tech Stack:** Next.js 15.5.31（Turbopack）、React 19.2.8、`@heroui/react` 3.2.9、`@tanstack/react-query` v5、axios 1.19.0、LakerTranslation IIFE、vitest + jsdom、pnpm。

## Global Constraints

- 向后兼容：API 路径/请求体/响应信封/鉴权（AppToken、AdminPost HMAC、X-Tenant-Id）零破坏；登录态 claim 双读 `tenant_id` 优先、`merchant_id` 兜底。
- `localStorage.appToken` 仍为鉴权源；cookie 仅作中间件边缘判断镜像。
- `issue_id: null`：无 issue 关联，本轮改动留在工作区由用户处理，不自动推送。
- 不新增项目风格不符的依赖；新增依赖走 pnpm。
- 构建命令：`pnpm build`（next build）；测试命令：`pnpm test`（vitest run）。

archived-with: 2026-12-28-migrate-to-nextjs-heroui
---

## Task 1: tasks.md 与仓库实现逐项对账

**Files:**
- Modify: `openspec/changes/migrate-to-nextjs-heroui/tasks.md`

**Interfaces:**
- Consumes: 当前 HEAD（`300ec7d..HEAD`）已存在的 `app/`、`middleware.ts`、`src/lib/`、`public/vendor/`。
- Produces: `tasks.md` 全部 43 项 `[x]`，每项附可复核证据（文件路径/命令）。

- [ ] **Step 1: 核对工程骨架（1.6–1.7）**

Run:
```bash
node -e "const p=require('./package.json'); console.log(p.scripts.dev, p.scripts.build, p.scripts.test)"
test ! -e index.html && test ! -e vite.config.mjs && test ! -e src/index.jsx && echo VITE_CLEAN
```
Expected: `next dev --turbopack next build vitest run`；`VITE_CLEAN`。

- [ ] **Step 2: 核对布局/鉴权/页面/壳层/i18n/API（2–8 节）**

Run:
```bash
ls app/layout.jsx app/not-found.jsx app/globals.css middleware.ts \
   src/lib/cookieAuth.js src/lib/request.js src/lib/apis.js src/lib/auth.js \
   src/lib/i18n/i18n.js src/lib/i18n/translation-config.js \
   public/vendor/laker-translation.iife.js src/app/providers.jsx src/components/PortalHeader.jsx
find app -name page.jsx | wc -l
find app -name layout.jsx | wc -l
```
Expected: 关键文件全部存在；页面 57+、布局 11（根 + 分组 + 欢迎页等）。

- [ ] **Step 3: 标记 43 项为完成并写入证据**

将 `tasks.md` 中所有 `- [ ]` 改为 `- [x]`；8.2 标注「可选，未启用（保留 app/api 扩展位）」；对每节补充证据（对应文件或验证命令）。

## Task 2: 构建与存量测试验证

**Files:**
- Verify: `package.json`、`next.config.mjs`、`vitest.config.mjs`
- Evidence: 控制台输出

**Interfaces:**
- Consumes: Task 1 的代码状态。
- Produces: `pnpm build` exit 0 与 `pnpm test` 全绿记录（写入 build 验证证据）。

- [ ] **Step 1: 运行生产构建**

Run:
```bash
pnpm build
```
Expected: exit 0，全部路由 + Middleware 编译通过，无 ENOENT/编译错误。

- [ ] **Step 2: 运行存量测试**

Run:
```bash
pnpm test
```
Expected: 4 个测试文件全过（`Home.test.js`、`request.test.js`、`SlideCaptcha.test.jsx`、`ssoConfig.test.js`），无失败。

## Task 3: 中间件与流式 SSR 冒烟

**Files:**
- Verify: `middleware.ts`、`app/layout.jsx`、`src/app/providers.jsx`

**Interfaces:**
- Consumes: `pnpm build` 产物。
- Produces: 302 / 200 / `{code:900}` 与首屏 HTML 分段的冒烟证据。

- [ ] **Step 1: 启动本地服务**

Run:
```bash
pnpm start -- -p 3100
```
Expected: 监听 3100。

- [ ] **Step 2: 验证中间件三场景**

Run（新终端）:
```bash
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://127.0.0.1:3100/user/manage
curl -s http://127.0.0.1:3100/api/ping
curl -s -o /dev/null -w "%{http_code}\n" -H "Cookie: appToken=smoke" http://127.0.0.1:3100/user/manage
```
Expected: 第一行 `307/302 .../sso?redirectUrl=%2Fuser%2Fmanage`；第二行 HTTP 200 且 body 含 `"code":900`；第三行 `200`。

- [ ] **Step 3: 验证首屏流式输出**

Run:
```bash
curl -sN -o /dev/null -w "ttfb=%{time_starttransfer} total=%{time_total}\n" http://127.0.0.1:3100/sso
```
Expected: HTML 外壳先到达（`ttfb` 明显小于 `total` 或分块可读），无 5xx。

- [ ] **Step 4: 停止本地服务**

Run: 终止 `pnpm start` 进程。
Expected: 端口释放。

## Task 4: 实现 Review 窗口与最终提交策略

**Files:**
- Modify: `openspec/changes/migrate-to-nextjs-heroui/.impetus.yaml`（通过 `impetus-state set`，禁止手改）

**Interfaces:**
- Consumes: Task 1–3 的验证证据与 `git diff --stat 300ec7d..HEAD`。
- Produces: 用户 Review 确认；`build_pause` 清空；可运行 build guard。

- [ ] **Step 1: 展示实现摘要并设置暂停点**

Run:
```bash
git diff --stat 300ec7d..HEAD
```
并通过 `impetus-state set migrate-to-nextjs-heroui build_pause review-pending` 标记暂停点，使用 decision-point protocol 等待用户确认实现是否符合预期。

- [ ] **Step 2: 用户确认后清空暂停点并进入退出条件**

用户选择「符合预期，继续」后执行：
```bash
impetus-state set migrate-to-nextjs-heroui build_pause null
```
`issue_id=null` 时改动留工作区由用户处理，不自动推送。

- [ ] **Step 3: 运行 build 阶段守卫**

Run:
```bash
impetus-guard migrate-to-nextjs-heroui build --apply
```
Expected: ALL CHECKS PASSED，phase 自动流转为 `verify`。

archived-with: 2026-12-28-migrate-to-nextjs-heroui
---

## 提交策略

完成所有 task、实现 Review 窗口通过后，按 `impetus/reference/commit-convention.md` 执行一次最终 build 提交；`issue_id=null` 时改动留在工作区由用户处理，不自动提交。
