# Design — 移除管理区入口 + 用户中心右上角多 icon 分组（高层）

## 架构决策

### 决策 1：管理区入口收敛方式

**选定方案**：完全移除门户右上角「管理区」dropdown + 移除 MenuSearch 的超管 manage 合并项。超管通过**纯 `/manage` URL 直访**进入管理后台。

- 理由：用户定调「管理功能不应出现在用户系统内」「超管自己用 /manage 进去」
- 不引入独立管理后台壳、不实现 `/manage/*` 路由级 superUser 守卫（留给后续 change）
- 影响面：`PortalHeader.jsx` L146-182 删除；`MenuSearch.jsx` L54-64 的 `isSuper` manage 合并删除

**备选（已否决）**：
- 保留侧栏超管小入口（齿轮 icon）— 否决，用户选 A「完全移除，纯 /manage 直访」
- 改为独立 `/admin` 后台壳 — 否决，范围过大且用户未要求

### 决策 2：用户中心右上角形式

**选定方案**：多个独立 icon dropdown（类似 v1「费用与组织」+「帮助」模式），按「财务 / 团队 / 个人」分组，每个 icon 下拉 1-2 项。

- 财务 icon：财务中心 `/user/finance/bills`、工单管理 `/case/workorder`
- 团队 icon：用户管理 `/user/manage`、授权管理 `/user/eiam/product`
- 个人 icon：企业信息 `/corp/info`

**备选（已否决）**：
- 单 icon 内分 3 段（一个 dropdown 三段）— 否决，用户选 B「多 icon 各 1-2 项」
- 并入现有用户头像 dropdown — 否决，用户中心应独立于头像

## 数据流 / 改动点

1. `src/lib/portalNav.js`
   - 新增导出 `HEADER_USER_GROUPS`：按财务/团队/个人分组的用户中心项（每项 `{ label, href, icon }`）
   - `PORTAL_NAV` 的 `user` 组标记为 header-only（加 `headerOnly: true` 或移除出 PORTAL_NAV，改由 `HEADER_USER_GROUPS` 承载）
   - `ADMIN_NAV_GROUPS` 保留（`/manage/*` 直访仍用），但门户不再引用

2. `src/components/PortalHeader.jsx`
   - 删除「管理区」dropdown（L146-182）及其 `adminMenuOpen` state、`ADMIN_NAV_GROUPS` import
   - 新增 `HEADER_USER_GROUPS` 渲染：每个分组一个 `Dropdown.Trigger`（icon + 分组名），点击展开该组项
   - icon 用 lucide（财务 `CreditCard`/`Wallet`、团队 `Users`/`Shield`、个人 `Building2`/`User`）

3. `src/components/PortalSidebar.jsx`
   - groups filter（L322-329）追加排除 `g.key === 'user'`（或 `g.headerOnly === true`）
   - 侧栏不再渲染用户中心

4. `src/components/MenuSearch.jsx`
   - 删除 `isSuper` 时合并 `ADMIN_NAV_GROUPS` 的逻辑（L54-64）
   - `isSuper` prop 可移除或保留但不再用于 manage 合并

## 边界与约束

- 不修改用户中心 5 个路由页面、租户/语言/头像 dropdown 行为
- 不修改 `v1/`
- i18n：新增分组名「财务/团队/个人」走 `i18nText()`
- 保持 HeroUI Dropdown API 一致（与现有租户/语言 dropdown 同模式）

## 风险

- 右上角 icon 数量增加（财务/团队/个人 3 个 + 现有租户/语言/头像），需注意横向空间与响应式；design 阶段确认 icon 尺寸与 overflow 处理
- 移除 MenuSearch manage 项后，超管唯一 UI 入口变成 `/manage` 直访 + URL，需确认 `/manage` 落地页可用（当前是占位，Task 4.7 未填）——本 change 不负责填占位，但 verify 时需提示
