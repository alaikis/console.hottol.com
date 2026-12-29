# Proposal — 移除门户右上角「管理区」入口，用户中心按财务/团队/个人分组移到右上角

## 问题背景

当前 Next.js 门户（`src/`）顶栏右上角（`PortalHeader.jsx` L142-306）包含一个「管理区」dropdown（`isSuper` 超管门控，`ADMIN_NAV_GROUPS` 指向 `/manage/*` + `/admin/*` HMAC 端点）。用户中心 5 项（用户管理 `/user/manage`、授权管理 `/user/eiam/product`、财务中心 `/user/finance/bills`、工单管理 `/case/workorder`、企业信息 `/corp/info`）目前放在左侧侧栏「用户中心」组（`portalNav.js` L11-21 + `PortalSidebar.jsx`）。

用户判断：
1. 管理功能不应出现在普通用户系统内——门户右上角不应露出管理入口；
2. 用户中心的东西应在右上角，而非左侧侧栏。

## 目标

- 移除 `PortalHeader.jsx` 右上角的「管理区」dropdown（`L146-182` 整块）；超管改为**纯 `/manage` URL 直访**进入管理后台，门户不再保留任何管理入口（包括 MenuSearch 的超管 manage 合并项也一并移除，见范围）。
- 将侧栏「用户中心」组移到右上角顶栏，按**「财务 / 团队 / 个人」多 icon 分组**（类似 v1「费用与组织」+「帮助」的多 icon 模式，而非合并成一个 dropdown）。
- 侧栏移除「用户中心」组（`PortalSidebar.jsx` 的 groups filter 增加 `g.key === 'user'`）。

## 范围

- 修改 `src/components/PortalHeader.jsx`：删除管理区 dropdown（L146-182）+ 新增用户中心多 icon dropdown（财务/团队/个人分组）
- 修改 `src/lib/portalNav.js`：将 `PORTAL_NAV` 的 `user` 组从「侧栏组」标记为「header 组」（或新增 `HEADER_USER_GROUPS` 导出，按财务/团队/个人分组）
- 修改 `src/components/PortalSidebar.jsx`：groups filter 排除 `g.key === 'user'`
- 修改 `src/components/MenuSearch.jsx`：移除超管 `isSuper` 时合并 `ADMIN_NAV_GROUPS` 的逻辑（L54-64），使 Ctrl+K 搜不到 `/manage/*`（门户不留管理入口）
- 不动后端 `/admin/*` HMAC 端点；不动 `/manage/*` 路由页面本身（超管直访 `/manage` 仍可达）

## 非目标（Out of Scope）

- 不实现独立管理后台壳（如 `/admin` 独立 layout）——用户明确"超管自己用 /manage 进去"
- 不实现 `/manage/*` 路由级 superUser 守卫（Next.js 当前缺失，留作后续 change）
- 不修改用户中心 5 个路由页面（`/user/manage`、`/user/eiam/product`、`/user/finance/bills`、`/case/workorder`、`/corp/info`）本身
- 不修改租户切换、语言切换、用户头像 dropdown（保留现有行为）
- 不修改 `v1/`（Vite 代）——本 change 仅 Next.js 版

## 验收标准

1. `PortalHeader.jsx` 不再渲染「管理区」dropdown；超管访问门户顶栏无管理入口
2. 右上角出现用户中心多 icon dropdown，按财务/团队/个人分组，点击可跳转对应路由
3. 侧栏不再显示「用户中心」组；云服务/计算与报表/授权与应用/网络与消息组保留
4. MenuSearch（Ctrl+K）不再能搜到 `/manage/*` 管理项
5. `npm test`（vitest）全绿；`npm run build`（next build）通过

## 分组映射（设计输入）

| 分组 | 项 | 路由 |
|------|----|------|
| 财务 | 财务中心 | `/user/finance/bills` |
| 财务 | 工单管理 | `/case/workorder` |
| 团队 | 用户管理 | `/user/manage` |
| 团队 | 授权管理 | `/user/eiam/product` |
| 个人 | 企业信息 | `/corp/info` |

> 注：工单管理归入「财务」分组是初版草案，design 阶段可调整（如工单归「个人」或单列）。用户未明确指定每项归属哪组，design 阶段 brainstorming 时确认。
