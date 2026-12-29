---
impetus_change: relocate-user-center-to-header-drop-admin-nav
role: technical-design
canonical_spec: openspec
archived-with: 2026-12-29-relocate-user-center-to-header-drop-admin-nav
status: final
---

# 移除门户右上角「管理区」入口，用户中心按财务/团队/个人分组移到右上角 — 技术设计

## 1. 目标

- 门户顶栏右上角不再渲染「管理区」dropdown；超管改为纯 `/manage` URL 直访进入管理后台。
- 侧栏「用户中心」组（用户管理/授权管理/财务中心/工单管理/企业信息）移到右上角，按「财务/团队/个人」3 个纯 icon 按钮分组，每 icon 下拉 1-2 项。
- 侧栏不再渲染「用户中心」组；云服务/计算与报表/授权与应用/网络与消息组保留。
- MenuSearch（Ctrl+K）不再能搜到 `/manage/*` 管理项。

## 2. 设计决策（已与用户确认）

| 决策点 | 选定 | 否决 |
|--------|------|------|
| 管理区入口 | 完全移除门户右上角 dropdown + MenuSearch manage 合并项，超管纯 `/manage` 直访 | 保留侧栏超管小入口；改独立 `/admin` 后台壳 |
| 用户中心右上角形式 | 3 个独立纯 icon 按钮（财务/团队/个人），每 icon 下拉 1-2 项 | 单 icon 内分 3 段；并入用户头像 dropdown |
| 分组图标 | 财务 `CreditCard`、团队 `Users`、个人 `Building2`（lucide） | — |
| 工单管理归属 | 「个人」组（工单更像自助服务） | 归财务；单列第 4 icon |
| 侧栏 user 组处理 | `PORTAL_NAV` 移除 user 组，由 `HEADER_USER_GROUPS` 承载；侧栏 filter 兼容（后端动态 menu 仍可能下发 user 组，需按 href 白名单+key 双重排除） | 标记 headerOnly 特判 |

## 3. 分组映射（最终）

| 分组 | lucide icon | 项 | 路由 |
|------|-------------|----|------|
| 财务 | `CreditCard` | 财务中心 | `/user/finance/bills` |
| 团队 | `Users` | 用户管理 | `/user/manage` |
| 团队 | `Users` | 授权管理 | `/user/eiam/product` |
| 个人 | `Building2` | 企业信息 | `/corp/info` |
| 个人 | `Building2` | 工单管理 | `/case/workorder` |

> 工单管理归「个人」组（用户确认）。财务组仅 1 项（财务中心），团队组 2 项，个人组 2 项。

## 4. 改动点

### 4.1 `src/lib/portalNav.js`

1. **新增导出 `HEADER_USER_GROUPS`**：
   ```js
   export var HEADER_USER_GROUPS = [
     { key: 'finance', label: '财务', icon: 'CreditCard',
       children: [
         { key: 'finance', label: '财务中心', href: '/user/finance/bills' },
       ] },
     { key: 'team', label: '团队', icon: 'Users',
       children: [
         { key: 'user-manage', label: '用户管理', href: '/user/manage' },
         { key: 'eiam', label: '授权管理', href: '/user/eiam/product' },
       ] },
     { key: 'personal', label: '个人', icon: 'Building2',
       children: [
         { key: 'corp', label: '企业信息', href: '/corp/info' },
         { key: 'workorder', label: '工单管理', href: '/case/workorder' },
       ] },
   ];
   ```
   icon 字段存 lucide 组件名（字符串），PortalHeader 侧 import 实际组件并映射（避免 portalNav 引入 lucide 依赖）。

2. **`PORTAL_NAV` 移除 `user` 组**（原 L11-21）。`HEADER_USER_GROUPS` 的 5 个 href 仍加入 `KNOWN_HREFS` 白名单（保持 MenuSearch/路由白名单不变，仅分组归属变化）——在 `PORTAL_NAV.forEach` 之外追加一段对 `HEADER_USER_GROUPS` children 的 `KNOWN_HREFS`/`HREF_GROUP_LABELS` 注册，group label 统一用「用户中心」（与原侧栏组 label 一致，保持 `HREF_GROUP_LABELS` 语义稳定）。

3. **`ADMIN_NAV_GROUPS` 保留不变**（`/manage/*` 直访仍引用），但门户 header 与 MenuSearch 不再引用。

### 4.2 `src/components/PortalHeader.jsx`

1. **删除「管理区」dropdown**：移除 L146-182 整块（`{auth && auth.isAuthed && isSuper && (...Dropdown...)}`）+ `adminMenuOpen` state（L26）+ `ADMIN_NAV_GROUPS` import（L13）+ 不再用的 `Fragment`/`Header`/`Separator` import（若其它处仍用则保留）。

2. **新增用户中心 3 个 icon dropdown**：在 `MenuSearch` 之后、租户切换之前，渲染 `HEADER_USER_GROUPS.map`，每组一个 `Dropdown`：
   - `Dropdown.Trigger` 用 `className="portal-header-btn portal-user-group-btn"`，内放 lucide icon（`CreditCard`/`Users`/`Building2`，`size={14} strokeWidth={1.75}`，与现有语言 `Globe` 同规格），无文字（纯 icon 按钮，tooltip `title={i18nText(group.label)}`）。
   - 每组一个独立 open state（`financeOpen`/`teamOpen`/`personalOpen`，或用单一 `userGroupOpen` 存 group key）。
   - `Dropdown.Popover > Dropdown.Menu`：`onAction(key)` 时 `window.location.href = key`（与现管理区/租户项跳转同模式）。
   - 每项 `Dropdown.Item`：`id=href`、`textValue=label`、内 `Label` 显示 label。

3. **保留**：租户切换、语言切换、用户头像 dropdown 不动。

### 4.3 `src/components/PortalSidebar.jsx`

- groups filter（L322-329）追加排除 `g.key === 'user'` 与 label==='用户中心'（双保险：静态已移除 user 组，但后端动态 `menu.groups` 仍可能下发 user 组，需按 key/label 排除）。
  ```js
  if (g.key === 'user' || g.label === '用户中心') return false;
  ```

### 4.4 `src/components/MenuSearch.jsx`

- 删除 `isSuper` 时合并 `ADMIN_NAV_GROUPS` 的逻辑（L57-62）；`ADMIN_NAV_GROUPS` import（L9）一并移除。
- `isSuper` prop 不再需要，可从 `MenuSearch` 签名移除；`PortalHeader` 调用 `<MenuSearch />` 不再传 `isSuper`。
- 结果：Ctrl+K 不再能搜到 `/manage/*`。`KNOWN_HREFS` 白名单仍含 user 中心 5 项（4.1 已注册），搜索仍可达用户中心路由。

## 5. 边界与约束

- 不修改用户中心 5 个路由页面本身；不动租户/语言/头像 dropdown；不动后端 `/admin/*` HMAC 端点。
- 不修改 `v1/`。
- i18n：分组名「财务/团队/个人」走 `i18nText()`；icon 无文字，仅 tooltip。
- 保持 HeroUI `Dropdown` API 与现有租户/语言 dropdown 一致。

## 6. 风险与缓解

- **右上角空间**：新增 3 个纯 icon 按钮（无文字，约 28px 各），现有右侧已有 菜单搜索 + 租户 + 语言 + 头像。3 icon 紧凑排列，预计不溢出；若窄屏溢出，CSS 加 `flex-wrap` 或 `overflow` 处理（design 留待 build 验证）。
- **后端动态 menu 下发 user 组**：`buildPortalNavGroups` 可能从后端菜单树生成 label==='用户中心' 的组；侧栏 filter 已按 key+label 双排除，避免重复显示。
- **`/manage` 落地页为占位**：本 change 不负责填占位（Task 4.7），verify 时需提示超管 `/manage` 直访可达但页面内容未完善。

## 7. 测试策略

- 单测（vitest）：
  - `portalNav.test.js`（新增或扩展）：断言 `HEADER_USER_GROUPS` 结构（3 组、5 项、href 正确、icon 字段存在）；`PORTAL_NAV` 不再含 user 组；`KNOWN_HREFS` 仍含 5 个 user 中心 href。
  - `MenuSearch` 相关测试：`isSuper=true` 时 `entries` 不含 `/manage/*`。
  - `PortalHeader` 渲染测试（如已有）：不再渲染「管理区」；渲染 3 个用户中心 icon trigger。
  - `PortalSidebar` 渲染：filter 排除 user 组后侧栏无「用户中心」。
- 集成：`npm test` 全绿；`npm run build`（next build）通过。
- 人工核对（task 5.3）：门户顶栏无「管理区」；右上角有财务/团队/个人 3 icon；侧栏无用户中心；超管直访 `/manage` 可达。

## 8. 非目标

- 不实现 `/manage/*` 路由级 superUser 守卫（留后续 change）。
- 不填 `/manage` 落地页占位（Task 4.7）。
- 不实现独立管理后台壳。
