# Proposal — 门户导航 SPA 化（消除整页重载）

## 问题背景

门户当前所有页面切换（侧边栏、顶栏用户组、Ctrl+K 菜单搜索、首页服务卡片/快捷入口、跨页按钮）
都触发**浏览器级整页重载**，因为导航实现全部绕过 Next.js 客户端路由：

- `next/link` 与 `router.push` 在 `src/` + `app/` 目录**零使用**。
- `PortalSidebar.jsx` 用原生 `<a href>`（L103/124/198/214）。
- `PortalHeader.jsx`、`MenuSearch.jsx`、首页 `page.jsx`、跨页按钮用 `window.location.href` 赋值。

后果：每次换页，根布局、Provider 栈（HeroI18n / QueryClient / Auth / Tenant / Laker）、
Header、Sidebar 全部销毁重建；React Query 内存缓存（`staleTime` 5min）随整页 reload 作废，
每次都重新拉数据，白屏时间长。

## 目标

- 把所有**站内导航**改为 SPA 路由：`<a href>` → `next/link`、`window.location.href` → `router.push`。
- 换页后仅卸载/挂载当前路由的 `children`（业务页），根布局、Provider 栈、Header、Sidebar、
  Laker client 保持挂载；React Query 内存缓存真正生效。
- 登出/SSO 等需清 JS 态的场景**保留** `window.location`（合理行为，不在本 change 范围）。

## 范围

- `src/components/PortalSidebar.jsx`：叶子/父行 `<a>` → `next/link`（约 4 处）。
- `src/components/PortalHeader.jsx`：用户组 5 入口、个人信息 `window.location.href` → `router.push`
  （`useRouter` 已在 L22，无需新引入；登出 L111 保留）。
- `src/components/MenuSearch.jsx`：搜索结果 `window.location.href` → `router.push` + 结果项 `<a>` → `Link`。
- `app/(portal)/page.jsx`：服务卡片 / quick-links / 「去充值」「查看全部」`<a href>` → `next/link`
  （`#services` 锚点保留原生）。
- `app/(portal)/(calc)/report/template/list/page.jsx`、`app/(portal)/(user)/user/finance/recharge/[orderId]/page.jsx`：
  跨页 `window.location.href` → `router.push`（两页已 import `useRouter`）。
- 回归验证：`npm test` + `npm run build`；人工核对换页不再整页重载、视觉/CSS 无破坏（`next/link`
  渲染出的仍是 `<a>`，样式零破坏）。

## 非目标

- 不改 `v1/` 代（已死备份）。
- 不引入 QueryClient 持久化（方案 B）或 DOM 桥接分片优化（方案 C）——本 change 只做导航 SPA 化（方案 A）。
- 不改变各路由的数据请求逻辑，仅让既有 React Query 缓存在 SPA 会话内生效。
- 登出/SSO 跳转保留 `window.location`。
