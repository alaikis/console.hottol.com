# Proposal: 结合数据库信息修复侧边栏菜单图标

## Why

侧边栏菜单数据来自后端 `/system/user/menu/list`（PostgreSQL `tb_menus` 表）。直连生产库只读盘点全部 83 条菜单记录后发现：**23 个菜单的图标解析失败，渲染为问号（`HelpCircle`）占位图标**——

1. `报表管理`（id=99）的 `icon` 字段为 `fa-file-excel-o`，前端 FA→lucide 映射表只有 `faFileExcel`，`toPascal` 归一化出 `faFileExcelO` 未命中 → 问号；
2. 其余 22 个菜单 `icon` 为空，依赖中文名启发式匹配，但名称（内网穿透/域名管理/端口转换/客户端列表/在线发信/发件帐户/任务管理/任务分组/执行器/节点管理/权限组/订阅场景/模型字典/文件生成/文件生成任务/文件生成数据/终端管理/计划任务/服务列表/数据库同步/小程序/公众号/EIAM）全部不命中现有 21 条关键词 → 问号。

> 侧边栏**标题不显示**与 Header 语言图标前**三个点**两个伴随症状，经线上 bundle 实测（devhub.hottol.com 部署于 2026-10-27 01:07 UTC）确认已在 `d7ab89a` 修复并部署：前者是 antd Menu items 误用 `title`（仅 tooltip）而非 `label`；后者是旧 Header 水平 `Menu` 空间不足时 antd 渲染的溢出"⋯"按钮（恰好位于语言图标前）。用户强刷缓存后两项均已恢复正常，**不属于本 change 范围**。退出登录再登录的"跳转异常"同为旧构建缓存问题（旧 SSO bundle 的 antd `Countdown` 非顶层导出缺陷，`97fe4e4` 已修复），本 change 仅顺带做登出时的跳转保护计数清理（见 What Changes 第 5 条）。

## What Changes

1. **映射表补全**：`src/utils/icons.js` 的 FA→lucide map 增加 `faFileExcelO → FileSpreadsheet`，覆盖 DB 实际取值 `fa-file-excel-o`。
2. **FA4 轮廓变体归一化**：`toPascal` 归一化时丢弃结尾的 `-o` 段（`fa-file-excel-o` → `faFileExcel`、`fa-comment-o` → `faComment`），兼容 FontAwesome 4 outline 命名。
3. **中文名启发式扩充**：按 DB 实际菜单名新增关键词规则（订阅/内网/域名/端口/客户端/终端/发信/帐户/计划/任务/执行/节点/权限/字典/模型/生成/同步/服务/小程序/公众号/eiam），并保证既有菜单的解析结果不变（纯追加、有序插入，不调整既有规则相对顺序的行为语义——仅将「订阅」提前至「用户」之前，使「用户订阅」得到更贴切的 Bell 而非 Users）。
4. **code 字段兜底提示**：`resolveMenuIcon` 在名称启发式之后新增 `menu.code`（DB 富信息：inp/scheduler/sms/ses/eiam/crawler/file/generate/subscribe/model/client/miniprogram/mp/sync/logis/report/task）小写包含判断，作为落入 `HelpCircle` 前的最后兜底，提升未来新菜单的健壮性。
5. **登出时清理跳转保护计数**：`Layout.js` 登出处理补调 `clearSsoRedirectGuard()`（`request.js` 已导出），清除 30 秒窗口内的陈旧跳转计数，避免退出→重登周期中累计计数误触「登录跳转异常」保护弹窗。
6. **SSO 回跳外部系统补带 code（兜底）**：新增 `ssoConfig.js` 的 `appendSsoCode(url, code)` 工具；`SSO.js` 的 `handleRedirect` 与 `request.js` 的 `/sso`+token 分支对**绝对 URL** 的 redirectUrl 补带 `code` 参数。背景：外部系统（如 ec.alaikis.com/sso）经 `devhub/sso?code=xxx&redirectUrl=<外部>` 落地时，前端兑换后直跳 redirectUrl 丢掉了 code，导致外部系统登录无法完成。后端「绝对 URL 直跳、不经中间页」的根因修复在 apigate 仓库另行 hotfix；本项为前端兜底，保证任何仍经中间页的流量不丢参数。

## Capabilities

### New Capabilities

- `sidebar-menu-icons`: 侧边栏菜单图标解析规则——以数据库 `tb_menus.icon` 实际取值为准的 FA→lucide 解析链（显式映射 → 轮廓变体归一化 → 中文名启发式 → code 兜底 → HelpCircle），及全部既有菜单图标的回归保证。

### Modified Capabilities

（无——不改动既有 spec 的需求；本变更为纯增量解析规则扩展。）

## Impact

- **代码**：`src/utils/icons.js`（映射表 + `toPascal` + `resolveMenuIcon`，核心）、`src/layout/Layout.js`（登出补一行 guard 清理）、`src/utils/ssoConfig.js`（新增 `appendSsoCode` 工具）、`src/pages/SSO.js` 与 `src/utils/request.js`（/sso 回跳对绝对 URL 补带 code）。
- **测试**：新增 `src/__tests__/icons.test.js`——以 DB 83 条菜单全量取值为 fixture，断言每条菜单解析到具体 lucide 组件（非 `HelpCircle`），并锁定既有取值不回归。
- **API/DB/后端**：无改动。不直连数据库（仅开发期只读盘点取值）；运行期仍经 `/system/user/menu/list`。
- **兼容性**：纯增量。既有已正确解析的 60 个菜单图标不变；仅原问号图标的 23 个菜单变化。无破坏性变更。
