---
change: spa-portal-navigation
design-doc: docs/superpowers/specs/2026-12-30-spa-portal-navigation-design.md
base-ref: 7faa7c5622815159ed9809d7f1553b3ffd13bd9d
archived-with: 2026-12-30-spa-portal-navigation
---

# 门户导航 SPA 化 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把门户所有站内导航（侧边栏、顶栏用户组、Ctrl+K 菜单搜索、首页卡片/快捷入口、跨页按钮）从「浏览器级整页重载」改为 Next.js 客户端路由（`next/link` + `router.push`），消除换页时根布局/Provider 栈/Header/Sidebar 的销毁重建与 React Query 内存缓存作废。

**Architecture:** 单 change 内 6 文件、约 12 处跳转点：展示型链接（侧栏/首页/搜索结果项）`<a>` → `next/link` 的 `<Link>`（渲染仍是 `<a>`，CSS 零破坏）；事件型跳转（顶栏 onAction/个人信息/搜索 go()/跨页按钮）`window.location.href` → `router.push`。登出（PortalHeader L111）与 `#services` 锚点保留原生。

**Tech Stack:** Next.js 15 App Router + React 19 + HeroUI + Laker i18n。

## Global Constraints

- `next/link` 渲染出的 DOM 仍是 `<a>`，类名不变，CSS/视觉零破坏。
- 登出/SSO（`window.location.href = "/sso"`，PortalHeader L111）保留 `window.location`，不在本 change 改。
- `#services` 同页锚点保留原生 `<a>`。
- `report/template/list` 与 `recharge/[orderId]` 的 query 拼接逐字保留进 `router.push`，避免行为漂移。
- `useRouter` 从 `next/navigation` import（已有 import 的组件不重复引入）。
- 不改 `v1/`（已死备份）；不引入 QueryClient 持久化（方案 B）/ DOM 桥接分片（方案 C）。
- 代码注释跟随项目既有风格（中文注释）。

archived-with: 2026-12-30-spa-portal-navigation
---

### Task 1: 侧边栏 `<a>` → `next/link`

**Files:**
- Modify: `src/components/PortalSidebar.jsx`（L103 折叠态叶子、L124 折叠态父行、L198 展开态叶子、L214 展开态父行；顶部 import）

**Interfaces:**
- Consumes: `node.href`、`node.label`、`t(node.label)`、`onNavigate`、`isHrefActive`、`aria-current`、既有 className
- Produces: `<Link href={node.href} ...>` 替换原 `<a href={node.href} ...>`；组件导出 `PortalSidebar` 签名不变

- [ ] **Step 1: 加 `next/link` import**

```jsx
import { Link } from 'next/link';
```

- [ ] **Step 2: 4 处 `<a href>` → `<Link href>`**

保留所有既有属性（`aria-current`、`className`、`onClick`），仅把开/闭标签从 `<a>` 换成 `<Link>`：

```jsx
<Link
  href={node.href}
  aria-current={active ? 'page' : undefined}
  className={active ? 'portal-flyout-link is-active' : 'portal-flyout-link'}
  onClick={onNavigate}
>
  {t(node.label)}
</Link>
```

- [ ] **Step 3: 勾选 tasks.md A1**

archived-with: 2026-12-30-spa-portal-navigation
---

### Task 2: 顶栏 `window.location.href` → `router.push`

**Files:**
- Modify: `src/components/PortalHeader.jsx`（L176 用户组 onAction、L294 个人信息；L111 登出**保留**）

**Interfaces:**
- Consumes: `useRouter`（已在 L5 import、L22 `var router = useRouter()`）
- Produces: `router.push(key)` / `router.push("/corp/info")`

- [ ] **Step 1: L176 `window.location.href = key` → `router.push(key)`**

```jsx
if (typeof key === "string" && key.indexOf("/") === 0) router.push(key);
```

- [ ] **Step 2: L294 `window.location.href = "/corp/info"` → `router.push("/corp/info")`**

（L111 登出 `window.location.href = "/sso"` 保持不动）

- [ ] **Step 3: 勾选 tasks.md B1 / B2**

archived-with: 2026-12-30-spa-portal-navigation
---

### Task 3: 菜单搜索 SPA 化

**Files:**
- Modify: `src/components/MenuSearch.jsx`（L91 `go()`、L150 结果项 `<a>`；顶部 import）

**Interfaces:**
- Consumes: `item.href`、既有 `usePortalMenu`/`PORTAL_NAV`
- Produces: `router.push(item.href)`；结果项 `<Link href={item.href}>`

- [ ] **Step 1: 加 import**

```jsx
import { useRouter } from 'next/navigation';
import { Link } from 'next/link';
```

（组件内已有 `var [open, setOpen] ...`，在 `MenuSearch()` 顶部加 `var router = useRouter();`）

- [ ] **Step 2: L91 `go()` 的 `window.location.href = item.href` → `router.push(item.href)`**

```js
var go = function (item) {
  if (!item) return;
  setOpen(false);
  router.push(item.href);
};
```

- [ ] **Step 3: L150 结果项 `<a href={item.href}>` → `<Link href={item.href}>`**（保留 `role`/`aria-selected`/`className`/`onMouseEnter`/`onClick`）

- [ ] **Step 4: 勾选 tasks.md C1**

archived-with: 2026-12-30-spa-portal-navigation
---

### Task 4: 首页卡片/快捷入口 SPA 化

**Files:**
- Modify: `app/(portal)/page.jsx`（L370 服务卡片、L415「去充值」、L497 quick-links、L521/L570「查看全部」；`#services` L303 保留原生；顶部 import）

**Interfaces:**
- Consumes: `next/link`、`q.href`、`child.redirect_url || child.router`、`serviceGroups`
- Produces: 站内 `<a href>` → `<Link href>`；`#services` 锚点保留 `<a>`

- [ ] **Step 1: 加 `next/link` import**

```jsx
import Link from 'next/link';
```

- [ ] **Step 2: 站内 `<a href>` → `<Link href>`**（服务卡片 L370、quick-links L497、「去充值」L415、「查看全部」L521/L570）；**L303 `<a href="#services">` 保留原生** `<a>`。

- [ ] **Step 3: 勾选 tasks.md D1**

archived-with: 2026-12-30-spa-portal-navigation
---

### Task 5: 跨页按钮 SPA 化

**Files:**
- Modify: `app/(portal)/(calc)/report/template/list/page.jsx`（L190；`useRouter` 已有 L9/31）
- Modify: `app/(portal)/(user)/user/finance/recharge/[orderId]/page.jsx`（L100；需补 `useRouter` import，该页 L9 仅 import `useParams`）

**Interfaces:**
- Consumes: `row.id`、`useRouter`
- Produces: `router.push('/report/record/list?template_id=' + row.id)`、`router.push('/user/finance/invoice')`（query 逐字保留）

- [ ] **Step 1: `report/template/list/page.jsx` L190 `window.location.href = '/report/record/list?template_id=' + row.id` → `router.push('/report/record/list?template_id=' + row.id)`**

- [ ] **Step 2: `recharge/[orderId]/page.jsx` 补 `useRouter` import 并在 `L100 window.location.href = '/user/finance/invoice'` → `router.push('/user/finance/invoice')`**

```jsx
import { useParams, useRouter } from 'next/navigation';
// 组件内
var router = useRouter();
```

- [ ] **Step 3: 勾选 tasks.md E1 / E2**

archived-with: 2026-12-30-spa-portal-navigation
---

### Task 6: 全量验证

**Files:**
- 无改动（纯验证）

- [ ] **Step 1: 跑 `npm test` 全绿**

Run: `npm test`
Expected: PASS（PortalHeader/PortalSidebar/MenuSearch 既有用例不回归）

- [ ] **Step 2: 跑 `npm run build` 通过**

Run: `npm run build`
Expected: PASS（无未用 import / 编译错误）

- [ ] **Step 3: 人工核对（勾选 tasks.md F1/F2/F3）**

点击侧栏/顶栏/搜索/首页/跨页 → 换页无整页白屏、Provider 不闪重挂载；登出仍走 `/sso` 硬跳；CSS/视觉无破坏。

archived-with: 2026-12-30-spa-portal-navigation
---

## 最终 build 提交

完成所有 task、实现 Review 窗口（build_pause: review-pending）通过后，按 `impetus/reference/commit-convention.md` 做一次 change 级 build 提交（issue_id 为 null 时改动可留在工作区由用户处理，不阻塞流转）。不得按 task 反复提交。
