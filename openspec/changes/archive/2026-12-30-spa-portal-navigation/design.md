# Design — 门户导航 SPA 化（高层）

## 架构决策

### 决策 1：导航统一走 Next.js 客户端路由

- **展示型链接**（侧栏菜单项、首页卡片/快捷入口、搜索结果列表项）→ `next/link` 的 `<Link>`。
  `next/link` 渲染出的 DOM 仍是 `<a>` 标签，现有 CSS/视觉选择器零破坏；它拦截默认导航、
  做客户端预取与路由切换，Provider 栈/Header/Sidebar 不重挂载。
- **事件型跳转**（顶栏用户组下拉 onAction、个人信息按钮、跨页 `window.location.href`）→
  `next/navigation` 的 `router.push(path)`。相关组件已 import `useRouter`（PortalHeader L22、
  两个跨页 L9），无需新增依赖。

### 决策 2：保留「需清 JS 态」的硬跳转

- 登出（PortalHeader L111 `window.location.href = "/sso"`）、SSO 回跳等需销毁 JS 上下文/清 cookie
  的场景**保留** `window.location`，不在本 change 改。这是合理行为，不是缺陷。
- 首页 `#services` 锚点（同页定位）保留原生 `<a href="#...">`。

### 决策 3：query 参数拼接保持等价

- `report/template/list/page.jsx:190` 的 `'/report/record/list?template_id=' + row.id` 与
  `recharge/[orderId]/page.jsx:100` 的路径，改 `router.push` 时**逐字保留** query 拼接，避免行为漂移。

## 数据流

```
点击侧栏/顶栏/首页/搜索/跨页按钮
   │  next/link <a> 或 router.push
   ▼
Next.js 客户端路由：仅卸载/挂载当前路由 children（业务页）
   │  根 layout / Provider 栈 / Header / Sidebar / Laker client 保持挂载
   ▼
React Query QueryClient（内存）跨路由存活 → staleTime 缓存真正命中
   │
   ▼
业务页 'use client' + useQuery：命中缓存则不重请求；仅挂载组件本体
```

## 风险

- **Laker DOM 桥接**：换页后 `fingerprint`（`window.location.pathname`）变化 + 新页渲染仍会触发
  一轮 MutationObserver 全量 walk + `notify()` 重渲染（既有行为，非本 change 引入）。本 change
  只消除「整页重载」，不消除该轮重渲染——那是方案 C 的范围。
- **next/link prefetch**：`<Link>` 默认 hover/prefetch 会预取目标路由 RSC，是收益（更快切换），
  但大量侧栏项同时 prefetch 会增加初始流量；如需可控可传 `prefetch={false}`（默认即可，观察后调）。
- **CSS 选择器**：`next/link` 仍渲染 `<a>`，类名不变，选择器命中不受影响。

## 测试策略

- `npm test`：既有 PortalHeader/Sidebar 用例不回归（行为语义不变，仅跳转方式变）。
- `npm run build`：Next.js 构建通过（无未用 import / 编译错误）。
- 人工核对：点击侧栏/顶栏/搜索/首页/跨页 → 换页无整页白屏（DevTools Network 无整页 document 请求，
  或仅当前路由预取），Provider 不闪重挂载；登出仍走 `/sso` 硬跳。
