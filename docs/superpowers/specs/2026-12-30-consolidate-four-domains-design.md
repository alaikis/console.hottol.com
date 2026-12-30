---
impetus_change: consolidate-four-domains
role: technical-design
canonical_spec: openspec
archived-with: 2026-12-30-consolidate-four-domains
status: final
---

# Design Doc — 功能域收敛 + 管理面消息中心（consolidate-four-domains）

## 概述

本 change 将门户侧栏功能域收敛为 4 大中心（通信/授权/文件生成/计划任务），
并新增管理面消息中心 4 页（模板/通道/Webhook/记录，全 CRUD）。
路由 URL 零变更，改动收敛到导航分组层 + 新增管理页。

## 技术设计

### 1. 侧栏导航重组（`src/lib/portalNav.js`）

#### 1.1 `PORTAL_NAV` 重组

| 组 | 页面数 | 页面 |
|----|--------|------|
| 概览 | 1 | 工作台 `/` |
| **通信中心** | 12 | sms 6（`/devops/sms/{home,sign,template,application,send,record}`）+ ses 3（`/devops/ses/{domain,account,records}`）+ msg-push 3（`/comm/msg-push/{channel,consumer,record}`） |
| **授权中心** | 10 | 开放平台 `/developer` + grant 2（`/grant/{list,group}`）+ applications 3（`/applications/{list,clients,authorizes}`）+ eiam 3（`/user/eiam/{product,group,endpoint}`） |
| **文件生成中心** | 3 | `/files/generate/task` + `/report/template/list` + `/report/record/list` |
| **计划任务中心** | 4 | `/calc/scheduler/{home,registry,execute_group}` + `/calc/backup/database` |
| 云服务（边缘） | 2 | `/devops/storage/{endpoint,buckets}` |
| 网络与消息（边缘） | 3 | `/network/inp/{domain,port,client}` |
| 平台管理 | 13 | 既有 `/manage/*` 13 项不变 |

- 边缘组保留 storage 与 INP，四大中心只收核心功能页。
- eiam 3 页在侧栏授权中心内重复列出（与 Header「团队→授权管理」入口并存）；
  `KNOWN_HREFS` 白名单经 `seenHref` 去重，两处可达不影响渲染。

#### 1.2 同步字段

- `GROUP_ORDER`：插入 4 大中心组名（通信中心/授权中心/文件生成中心/计划任务中心），保留边缘组名
- `GROUP_KEYWORD_RULES`：新增 4 大中心关键词规则（「短信/邮件/推送」→通信中心、「授权/应用/开发者/eiam」→授权中心、「文件生成/报表/文档」→文件生成中心、「计划任务/调度/备份」→计划任务中心）
- `MODULE_GROUP_LABELS`：新增后端 group 字段映射（`comm/message`→通信中心、`grant/auth`→授权中心、`file/report`→文件生成中心、`scheduler/calc`→计划任务中心），保留旧 code 映射向后兼容

#### 1.3 后端 `tb_menus` group 同步（apigate 侧，本仓库外）

`buildPortalNavGroups` 优先消费后端 `group` 字段，静态 `PORTAL_NAV` 仅在无后端菜单时回退。
需在 apigate 仓库同步 `tb_menus` 对应菜单行 `group` 字段为新中心名（记录约定，apigate 侧执行）。

### 2. 消息中心 4 页（全 CRUD）

#### 2.1 页面位置

```
app/(portal)/(admin)/manage/message/
├── template/page.jsx   # 消息模板（全 CRUD + 版本 + 预览 + 激活）
├── channel/page.jsx    # 通道（全 CRUD + 启停 + 测试）
├── webhook/page.jsx    # Webhook（全 CRUD + 订阅 + 启停 + 测试）
└── record/page.jsx     # 发送记录与统计（只读列表）
```

#### 2.2 端点（apigate 已核实，前端 apis.js L169-188 已封装）

| 页面 | 端点 |
|------|------|
| 模板 | `/admin/template/{list,version/list,create,update,activate,preview}` |
| 通道 | `/admin/channel/{list,create,update,delete,status,test}` |
| Webhook | `/admin/webhook/{list,subscribe,update,delete,status,test}` |
| 记录 | `/admin/message/record/list` |

> 注意：open 阶段 design.md 写的 `/admin/message/template/*` 有误，实际模板端点为
> `/admin/template/*`（唯一带 `message` 前缀的是 `/admin/message/record/list`）。

#### 2.3 实现模式（对齐 `/manage/alert`）

每页：
- `'use client'` + `useI18nTick`（i18n）
- `AdminCredGuard` 组件包裹（`hasCred`/`missing` 门控）
- `useQuery`（`@/lib/query`）拉列表，`enabled: hasCred`
- `useMutation`（`@/lib/query`）做 create/update/delete/activate/preview/test/status/subscribe
- `ConfirmDialog`（`useConfirm`）确认删除/激活/测试类操作
- `toast`（`@heroui/react`）提示成功/失败
- `DataGrid`（`@/components/DataGrid`）渲染列表
- `ModalRoot`/`ModalBody` 等做新增/编辑弹窗

record 页纯列表（无 mutation），其余 3 页全 CRUD。

#### 2.4 降级

凭据缺失（`localStorage` 无 `hottol_admin_key`/`hottol_admin_secret`）时
`AdminCredGuard` 显示「未配置管理密钥」引导，页面不崩溃（`isAdminCredentialError` 既有语义）。

### 3. `ADMIN_NAV_GROUPS` 加组

`portalNav.js` 的 `ADMIN_NAV_GROUPS`（供 `/manage` 落地页与未来管理壳引用）新增
「消息中心」组，含 4 项（template/channel/webhook/record，`href` 指向 `/manage/message/*`）。

## 数据流

```
侧栏渲染：
  后端 /system/user/menu/list (tb_menus, group=新中心名)
    → buildPortalNavGroups（group 优先 / 静态 PORTAL_NAV 回退）
    → PortalSidebar 按 GROUP_ORDER 渲染 4 大中心 + 边缘组

消息中心：
  /manage/message/* 页面
    → AdminCredGuard（localStorage hottol_admin_key/secret）
    → apis.get* /admin/{template,channel,webhook,message/record}/* (AdminPost, HMAC)
    → apigate /admin/* → 数据
```

## 向后兼容

- URL 零变更，四大中心内部页面逻辑零改动（仅分组归属变更）
- 静态 `PORTAL_NAV` 重组不改 `buildPortalNavGroups` 白名单语义（`KNOWN_HREFS` 自动注册）
- 既有 `/manage/*` 13 页与 `ADMIN_NAV_GROUPS` 既有组不受影响（消息中心为新增组）
- `MODULE_GROUP_LABELS` 保留旧 code 映射，后端未同步 group 字段时回退仍正确
- 未实现端点降级不破坏既有消费方

## 测试策略

- 回归 `src/__tests__/` portalNav / 菜单断言（分组变更后更新期望）
- `npm test`（vitest）全绿
- `npm run build`（next build）通过
- 消息中心 4 页人工抽查：`AdminPost` 路径 + 凭据缺失降级提示

## 非目标

- 不改后端 `/admin/*` HMAC 端点实现本身（仅前端消费）
- 不改 `v1/` 备份目录
- 不重构四大中心内部已有页面的业务逻辑（仅分组归属变更）
- 不实现独立管理后台壳（`/manage` 直访模式保持现状）
- 后端 `tb_menus` group 字段同步在 apigate 仓库处理，本仓库仅记录约定
