# Design — 功能域收敛 + 管理面消息中心（高层）

## 架构决策

### 决策 1：分组收敛在 `portalNav.js` 静态层 + 后端 group 字段双写

`buildPortalNavGroups` 的解析链（`resolveGroupLabel`）优先消费后端 `tb_menus` 的 `group` 字段
（`MODULE_GROUP_LABELS` 映射），仅在后端无菜单时回退静态 `PORTAL_NAV`。
因此收敛必须**双写**：

- 前端：`PORTAL_NAV` 重组为 4 大中心（通信 / 授权 / 文件生成 / 计划任务），`GROUP_ORDER`、
  `GROUP_KEYWORD_RULES`、`MODULE_GROUP_LABELS` 同步更新；
- 后端：`tb_menus` 对应菜单行的 `group` 字段同步为新中心名（apigate 仓库处理，本 change 仅记录约定）。

不引入新的导航机制，不修改 `buildPortalNavGroups` 的递归/白名单逻辑本身。

### 决策 2：路由迁移策略 = 目录归组 + href 白名单同步

- 页面目录按中心归组（如 `app/(portal)/(comm)/`、`app/(portal)/(grant)/`、
  `app/(portal)/(files)/`、`app/(portal)/(scheduler)/`），保留 App Router 路由结构；
- `portalNav.js` 的 `href` 白名单与目录一一对应，`KNOWN_HREFS` 由 `PORTAL_NAV` 自动注册，无独立清单需改；
- 旧路径不做重定向（项目当前无 redirect 约定，避免引入新机制；v1 归档路径本就不可达）。

### 决策 3：消息中心 4 页对齐 `/manage/*` 既有模式

`/manage/alert`（alert/page.jsx）已确立标准模式，消息中心 4 页直接复用，零新机制：

`app/(portal)/(admin)/manage/message/`
├── template/page.jsx    # 消息模板 /admin/template/*（list/version/list/create/update/activate/preview）
├── channel/page.jsx     # 通道 /admin/channel/*（list/create/update/delete/status/test）
├── webhook/page.jsx     # Webhook /admin/webhook/*（list/subscribe/update/delete/status/test）
└── record/page.jsx      # 发送记录与统计 /admin/message/record/list
```

- 每页：`'use client'` + `AdminCredGuard`（`hasCred`/`missing` 门控）+ `useQuery`/`useMutation`（`@/lib/query`）
- apis：`src/lib/apis.js` L169-188 既有具名封装（`AdminPost`，`/admin/template|channel|webhook|message/record`）直接复用，无需新增封装
- 端点缺失/未实现时：页面经 `AdminCredGuard` 降级显示「未配置管理密钥」引导，不崩溃
  （`isAdminCredentialError` 既有语义）

### 决策 4：端点清单以 apigate `docs/api-reference.md` 为准

消息中心端点已在 apigate 控制器核实（`controllers/AdminController/service/comm/` 下
`TemplateController`/`ChannelController`/`WebhookController`/`MessageStatsController`）：
`/admin/template/*`、`/admin/channel/*`、`/admin/webhook/*`、`/admin/message/record/list`。
前端 `src/lib/apis.js` L169-188 已封装对应 `AdminPost` 调用，消息中心 4 页直接复用，无需新增封装。
`/admin/*` 一律走 `AdminPost`（`{key, bizContent}` + HMAC 签名头，AGENTS.md 第 6 节约束：
bizContent 不能为空、签名参数避免数组/null）。

## 数据流

```
侧栏渲染：
  后端 /system/user/menu/list (tb_menus, group=新中心名)
    → buildPortalNavGroups（group 优先 / 静态 PORTAL_NAV 回退）
    → PortalSidebar 按 GROUP_ORDER 渲染 4 大中心

消息中心：
  /manage/message/* 页面
    → AdminCredGuard（localStorage hottol_admin_key/secret）
    → apis.get* /admin/{template,channel,webhook}/* + /admin/message/record/list (AdminPost, HMAC)
    → apigate /admin/* → 数据
```

## 向后兼容

- 四大中心内部页面逻辑零改动（仅分组归属变更，URL 零变更）
- 静态 `PORTAL_NAV` 重组不改 `buildPortalNavGroups` 白名单语义（`KNOWN_HREFS` 自动注册）
- 既有 `/manage/*` 13 页与 `ADMIN_NAV_GROUPS` 既有组不受影响（消息中心为**新增**组）
- 未实现端点降级不破坏既有消费方
