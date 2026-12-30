---
impetus_change: spa-portal-navigation
role: technical-design
canonical_spec: openspec
archived-with: 2026-12-30-spa-portal-navigation
status: final
---

# 门户导航 SPA 化 — 技术设计

> 把门户所有站内导航（侧边栏、顶栏用户组、Ctrl+K 菜单搜索、首页卡片/快捷入口、跨页按钮）
> 从「浏览器级整页重载」改为 Next.js 客户端路由（`next/link` + `router.push`），
> 消除换页时根布局/Provider 栈/Header/Sidebar 的销毁重建与 React Query 内存缓存作废。

## 1. 现状与根因

当前换页全部走硬跳转（`next/link` 与 `router.push` 在 `src/` + `app/` 零使用）：

- `PortalSidebar.jsx`：叶子/父行 4 处原生 `<a href>`（L103/124/198/214），点击触发浏览器默认导航。
- `PortalHeader.jsx`：L176 用户组 5 入口、L294 个人信息用 `window.location.href = ...`（`useRouter` 已在 L22 却未用于导航）。
- `MenuSearch.jsx`：L91 `go()` 的 `window.location.href`；L150 结果项 `<a href>`。
- `app/(portal)/page.jsx`：L370 服务卡片、L415「去充值」、L497 quick-links、L521/L570「查看全部」均原生 `<a href>`。
- 跨页：`report/template/list/page.jsx:190`、`recharge/[orderId]/page.jsx:100` 用 `window.location.href`。

后果：每次换页整页重载，根布局 + Provider 栈（HeroI18n/QueryClient/Auth/Tenant/Laker）全部重建，
React Query 的 `staleTime` 内存缓存随 JS 上下文销毁而作废，每次重新拉数据。

## 2. 改动点位（6 文件、约 12 处跳转点）

| 文件 | 改动 | 行号 |
|------|------|------|
| `src/components/PortalSidebar.jsx` | 4 处 `<a href>` → `next/link` 的 `<Link>`；import `next/link`；保留 `className`/`aria-current`/`onClick`（折叠态 `onNavigate` 关闭 popup 行为不变） | L103/124/198/214 |
| `src/components/PortalHeader.jsx` | L176 用户组 `window.location.href = key` → `router.push(key)`；L294 `"/corp/info"` → `router.push("/corp/info")`；**L111 登出保留** `window.location` | L176/294 |
| `src/components/MenuSearch.jsx` | L91 `go()` 的 `window.location.href` → `router.push`；L150 结果项 `<a>` → `Link`；补 import `next/navigation`（`useRouter`）+ `next/link` | L91/150 |
| `app/(portal)/page.jsx` | 站内 `<a href>` → `next/link`（服务卡片 L370、「去充值」L415、quick-links L497、「查看全部」L521/L570）；**`#services` 锚点保留原生** | L370/415/497/521/570 |
| `app/(portal)/(calc)/report/template/list/page.jsx` | L190 `window.location.href = '/report/record/list?template_id=' + row.id` → `router.push`（query 拼接逐字保留；`useRouter` 已有） | L190 |
| `app/(portal)/(user)/user/finance/recharge/[orderId]/page.jsx` | L100 `window.location.href = '/user/finance/invoice'` → `router.push`（该页仅 import `useParams`，补 `useRouter`） | L100 |

## 3. 关键取舍与风险

- **登出/SSO 保留 `window.location`**：`PortalHeader.jsx:111` 登出跳 `/sso` 需清 JS 态/cookie，硬跳合理，不在本 change。
- **`#services` 同页锚点保留原生 `<a>`**：同页定位，非路由跳转。
- **CSS 零破坏**：`next/link` 渲染出的 DOM 仍是 `<a>`，类名不变，既有视觉选择器命中不受影响。
- **query 参数逐字保留**：`report/template/list` 与 `recharge/[orderId]` 的 query 拼接原样搬进 `router.push`，避免行为漂移。
- **Laker DOM 桥接（方案 C 范围，不在本 change）**：换页后 `fingerprint`（`window.location.pathname`）变化 + 新页渲染仍会触发一轮全量 walk + `notify()` 重渲染。本 change 只消除「整页重载」，不消除该轮重渲染；如需进一步消除卡顿，单独开方案 C 的 change。
- **预取流量**：`next/link` 默认 hover 预取目标 RSC，是收益（切换更快）；若侧栏大量项同时预取增加初始流量，必要时传 `prefetch={false}`。

## 4. 数据流

```
点击侧栏/顶栏/搜索/首页/跨页
   │  next/link <a>（拦截默认导航）或 router.push
   ▼
Next.js 客户端路由：仅卸载/挂载当前路由 children（业务页 'use client' + useQuery）
   │  根 layout / Provider 栈 / Header / Sidebar / Laker client 保持挂载
   ▼
React Query QueryClient（内存）跨路由存活 → staleTime 缓存真正命中
   ▼
命中缓存则不重请求；仅挂载业务页组件本体（换页无整页白屏）
```

## 5. 测试策略

- `npm test`：PortalHeader / PortalSidebar / MenuSearch 既有用例不回归（行为语义不变，仅跳转方式变）。
- `npm run build`：Next.js 构建通过（无未用 import / 编译错误）。
- 人工核对：点击各导航点换页无整页白屏、Provider 不闪重挂载；登出仍走 `/sso` 硬跳。

## 6. 非目标

- 不改 `v1/`（已死备份）。
- 不引入 QueryClient 持久化（方案 B）或 DOM 桥接分片（方案 C）。
- 不改变各路由的数据请求逻辑，仅让既有 React Query 缓存在 SPA 会话内生效。
- 登出/SSO 保留 `window.location`。
