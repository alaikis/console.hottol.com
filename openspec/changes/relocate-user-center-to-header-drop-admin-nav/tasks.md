# Tasks — 移除管理区入口 + 用户中心右上角多 icon 分组

## 1. portalNav.js 数据层

- [x] 1.1 新增 `HEADER_USER_GROUPS` 导出：按财务/团队/个人分组，每项含 `{ key, label, href, icon }`（icon 用 lucide 名）
- [x] 1.2 `PORTAL_NAV` 的 `user` 组移除，由 `HEADER_USER_GROUPS` 承载（5 个 href 仍注册进 `KNOWN_HREFS` 白名单）
- [x] 1.3 确认 `ADMIN_NAV_GROUPS` 保留不变（/manage 直访仍用）

## 2. PortalHeader.jsx

- [x] 2.1 删除「管理区」dropdown 及 `adminMenuOpen` state、`ADMIN_NAV_GROUPS` import
- [x] 2.2 新增 `HEADER_USER_GROUPS` 渲染：每组一个 icon Dropdown.Trigger（财务/团队/个人），点击展开该组项，点击项跳转对应 href
- [x] 2.3 确认 icon 与现有租户/语言/头像 dropdown 视觉协调（lucide `CreditCard`/`Users`/`Building2`，size=14 同规格）

## 3. PortalSidebar.jsx

- [x] 3.1 groups filter 追加排除用户中心组（`g.key === 'user'` 或 `g.label === '用户中心'`，双保险防后端动态 menu）
- [x] 3.2 确认侧栏剩余组（概览/云服务/计算与报表/授权与应用/网络与消息）正常渲染（portal-sidebar 测试通过）

## 4. MenuSearch.jsx

- [x] 4.1 删除 `isSuper` 时合并 `ADMIN_NAV_GROUPS` 的逻辑；`isSuper` prop 移除；`PortalHeader` 调用处同步去掉
- [x] 4.2 确认 Ctrl+K 不再能搜到 `/manage/*`；其他路由搜索正常

## 5. 验证

- [x] 5.1 `npm test`（vitest）全绿（14 test files，含 portal-nav 7 / portal-header 3 / portal-sidebar 1）
- [x] 5.2 `npm run build`（next build）通过
- [x] 5.3 人工核对：门户顶栏无「管理区」；右上角有财务/团队/个人 3 icon；侧栏无用户中心组；超管直访 /manage 可达（Review 窗口确认）
