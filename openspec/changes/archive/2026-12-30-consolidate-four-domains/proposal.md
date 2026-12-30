# Proposal — 功能域收敛：通信 / 授权 / 文件生成 / 计划任务 四大中心 + 管理面消息中心

## 问题背景

当前 Next.js 门户（`app/(portal)/`）的功能页面已存在，但侧栏导航（`src/lib/portalNav.js` 的 `PORTAL_NAV`，以及后端 `tb_menus` 的 `group` 字段经 `buildPortalNavGroups` 消费）将相关功能分散在 6 个分组中：

| 功能 | 当前分布（`portalNav.js` 静态组） | 分散位置 |
|------|------|------|
| 通信/消息 | 「云服务」（sms 6 页 + ses 3 页 + storage 2 页）+「网络与消息」（msg-push 3 页） | 2 个组 |
| 授权管理 | 「授权与应用」（grant 2 + applications 3 + developer 1）+ Header「团队→授权管理」（eiam 3 页） | 侧栏 + Header |
| 文件生成 | 「计算与报表」（files/generate/task + report 2 页） | 与计划任务混组 |
| 计划任务 | 「计算与报表」（calc/scheduler 3 页 + backup 1 页） | 与文件生成混组 |

用户目标：把功能主要聚集到**通信、授权管理、文件生成、计划任务**四块（功能域收敛），并且范围 C 包含**开发尚未实现的管理面消息中心**（`/admin/template`、`/admin/channel`、`/admin/webhook`、`/admin/message` 对应前端页——v1 仅有 apis 封装，无页面；当前 `app/(portal)/(admin)/manage/` 也尚无消息中心页）。

## 目标

1. **功能域收敛**：将侧栏 4 大功能域归组为 4 个中心——通信中心、授权中心、文件生成中心、计划任务中心；分散在其他分组中的相关页面迁入对应中心（可能涉及路由路径调整）。
2. **管理面消息中心**：新增 4 个管理页（消息模板、通道、Webhook、发送记录与统计），对齐既有 `/manage/*` 页面模式（`AdminCredGuard` + `useAdminCred` + `AdminPost`），端点走 `/admin/message/*`。
3. 同步后端 `tb_menus` 的 `group` 字段（`buildPortalNavGroups` 优先消费后端菜单），前端静态 `PORTAL_NAV` 仅作回退保持同步。

## 范围

- 修改 `src/lib/portalNav.js`：`PORTAL_NAV` 重组为 4 大中心（+ 概览/平台管理），更新 `GROUP_ORDER` / `GROUP_KEYWORD_RULES`
- 迁移相关页面目录（`app/(portal)/` 下），调整 `portalNav.js` 中对应 `href` 白名单
- 新增 `app/(portal)/(admin)/manage/message/` 下 4 个页面（template / channel / webhook / record）
- 新增 `src/lib/apis.js` 中 `/admin/message/*` 的具名封装（对齐 `AdminPost` 约定）
- 后端 `tb_menus` group 字段同步（apigate 侧，按 AGENTS.md 第 7 节协作约定，在本仓库外处理）
- 回归 `src/__tests__/` 相关断言（portalNav / 菜单）

## 非目标（Out of Scope）

- 不改后端 `/admin/*` HMAC 端点实现本身（仅前端消费）
- 不改 `v1/` 备份目录
- 不重构四大中心内部已有页面的业务逻辑（仅目录/路由/分组迁移）
- 不实现独立管理后台壳（`/manage` 直访模式保持现状）
- 消息中心 4 页的**后端端点若尚未实现**，本 change 仅做前端页面 + apis 封装，端点缺失时走 `AdminCredGuard` 降级（不崩溃）；后端端点开发在 apigate 仓库处理

## 验收标准

1. 侧栏呈现 4 大功能中心（通信/授权/文件生成/计划任务）+ 概览 + 平台管理，无相关页面散落在其他组
2. 四大中心内所有既有页面可访问（迁移后路由 404 检查）
3. 新增消息中心 4 页在 `/manage` 区可达，`AdminPost` 调用路径正确，凭据缺失时降级提示
4. `npm test`（vitest）全绿；`npm run build`（next build）通过

## 待设计阶段确认

- 4 大中心的具体命名与包含页面清单（storage 是否并入通信中心？backup 是否并入计划任务中心？）
- 路由路径调整策略：保留原路径（只改分组）vs 重命名路径（改目录 + 白名单）
- 消息中心 4 页的端点清单（`/admin/message/*` 具体子路径，需对照 apigate `docs/api-reference.md`）
