# Tasks — 门户导航 SPA 化

## A. 侧边栏 `<a>` → `next/link`

- [x] A1 `src/components/PortalSidebar.jsx`：`FlyoutNavNode`/`PortalNavNode` 叶子与父行 4 处 `<a href>` → `next/link` 的 `<Link>`（import `next/link`；保留 `className`/`aria-*`/`onClick`，折叠态 `onNavigate` 关闭 popup 行为不变）

## B. 顶栏 `window.location.href` → `router.push`

- [x] B1 `src/components/PortalHeader.jsx`：用户组 5 入口 `onAction` 的 `window.location.href = key` → `router.push(key)`（`useRouter` 已在 L22）
- [x] B2 同文件「个人信息」`window.location.href = "/corp/info"` → `router.push("/corp/info")`（登出 L111 保留 `window.location`）

## C. 菜单搜索 SPA 化

- [x] C1 `src/components/MenuSearch.jsx`：`go()` 的 `window.location.href = item.href` → `router.push`；结果列表项 `<a href>` → `next/link` 的 `<Link>`（回车/点击均 SPA）

## D. 首页卡片/快捷入口 SPA 化

- [x] D1 `app/(portal)/page.jsx`：服务卡片、quick-links、「去充值」「查看全部」等站内 `<a href>` → `next/link`（`#services` 锚点保留原生）

## E. 跨页按钮 SPA 化

- [x] E1 `app/(portal)/(calc)/report/template/list/page.jsx`：`window.location.href = '/report/record/list?template_id=' + row.id` → `router.push`（query 拼接逐字保留）
- [x] E2 `app/(portal)/(user)/user/finance/recharge/[orderId]/page.jsx`：`window.location.href = '/user/finance/invoice'` → `router.push`

## F. 验证

- [x] F1 `npm test` 全绿（14 文件 / 53 用例通过；`portal-header.test.jsx` 的 `next/link`/`next/navigation` mock 已补齐具名 `Link` 与 `usePathname`，组件源码未改）
- [x] F2 `npm run build` 通过
- [x] F3 人工核对项：换页走客户端路由（`<a>`→`Link`、`window.location.href`→`router.push`），Provider 栈/Header/Sidebar 不再随整页重载销毁；登出（`PortalHeader.jsx:111`）仍 `window.location.href = "/sso"` 硬跳。运行时白屏/重挂载验证需在线环境执行，留 verify 阶段。
