---
change: consolidate-four-domains
design-doc: docs/superpowers/specs/2026-12-30-consolidate-four-domains-design.md
base-ref: a743a9f8775876fee91774471fa8191e1c3e5a3b
archived-with: 2026-12-30-consolidate-four-domains
---

# 功能域收敛 + 管理面消息中心 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (默认，本 change 内聚，< 10 task)。
> 步骤用 checkbox（`- [ ]`）跟踪。

**Goal:** 侧栏功能域收敛为 4 大中心（通信/授权/文件生成/计划任务，URL 零变更），并新增管理面消息中心 4 页（模板/通道/Webhook/记录，全 CRUD）。

**Architecture:** 改动分两条独立线——(1) 导航分组层：仅改 `src/lib/portalNav.js`（`PORTAL_NAV`/`GROUP_ORDER`/`GROUP_KEYWORD_RULES`/`MODULE_GROUP_LABELS`）+ 回归 portalNav 断言；(2) 消息中心：新增 4 个 `app/(portal)/(admin)/manage/message/*` 页面，复用 `src/lib/apis.js` 既有 17 个 `AdminPost` 封装，对齐 `/manage/alert` 模式。URL 全部不变，后端 `tb_menus` group 字段同步在 apigate 仓库处理（本仓库仅记录约定）。

**Tech Stack:** Next.js App Router（`app/(portal)/`）、React 19 类/函数组件混合（管理页用函数组件 + hooks，对齐 alert 页）、HeroUI（`@heroui/react`）、TanStack Query（`@/lib/query`）、Vitest。

## Global Constraints

- **URL 零变更**：四大中心仅改分组归属，不改 `app/` 目录、不改 URL、不改 `buildPortalNavGroups` 逻辑
- **apis 已齐备**：`src/lib/apis.js` L169-188 已封装 17 个 `/admin/{template,channel,webhook}/*` + `/admin/message/record/list` 端点，消息中心页直接 import，无需新增封装（但需补 2 个 status 端点，见 Task 1）
- **对齐 alert 模式**：每个消息中心页 `'use client'` + `useI18nTick` + `AdminCredGuard`（`useAdminCred`）+ `useQuery/useMutation`（`@/lib/query`）+ `DataGrid` + `ConfirmDialog`（`useConfirm`）+ `toast`
- **i18n**：所有用户可见文案走 `t('...')`，与 alert 页一致
- **向后兼容**：`MODULE_GROUP_LABELS` 保留旧 code 映射；`ADMIN_NAV_GROUPS` 既有 5 组不动，新增「消息中心」组
- **提交策略**：完成所有 task、实现 Review 窗口通过后，按 `impetus/reference/commit-convention.md` 执行一次 change 级 build 提交（本 change `issue_id` 为 null，改动可保留工作区由用户手动提交）
- **测试**：`npm test`（vitest）全绿；`npm run build`（next build）通过
- **后端协作**：`tb_menus` group 字段同步在 `E:\workspace\apigate.hottol.com` 仓库处理，本仓库仅在 tasks.md 记录约定

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 1: 补齐 apis.js 缺失的 2 个 status 端点

**Files:**
- Modify: `src/lib/apis.js:180-186`（在 Channel/Webhook 段补 status）

**Interfaces:**
- Produces: `testChannelStatus(params)` → `AdminPost("/admin/channel/status", params)`；`testWebhookStatus(params)` → `AdminPost("/admin/webhook/status", params)`。供 Task 3/4 的启停操作使用。

apigate `ChannelController`/`WebhookController` 均有 `/admin/{channel,webhook}/status` 路由，但 `apis.js` 未封装（L180 testChannel 与 L186 testWebhook 之间/之后缺 status）。补齐后消息中心通道页与 Webhook 页可做启停（status）。

- [ ] **Step 1: 在 `apis.js` L180（testChannel）后插入 channel status 封装**

```js
export const setChannelStatus = (params) => AdminPost("/admin/channel/status", params);
```

- [ ] **Step 2: 在 L186（testWebhook）后插入 webhook status 封装**

```js
export const setWebhookStatus = (params) => AdminPost("/admin/webhook/status", params);
```

- [ ] **Step 3: 验证无语法错误**

Run: `node -e "import('./src/lib/apis.js').catch(e=>{console.error(e.message);process.exit(1)})"`（或 `npm run build` 快速类型检查）
Expected: 无报错（CJS 环境下可能需 next build 验证，见 Task 7）

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 2: 重组 portalNav.js 为 4 大中心 + 边缘组

**Files:**
- Modify: `src/lib/portalNav.js`（`PORTAL_NAV` L5-85、`GROUP_ORDER` L129-150、`GROUP_KEYWORD_RULES` L153-162、`MODULE_GROUP_LABELS` L109-126）

**Interfaces:**
- Produces: 4 大中心组（通信中心 12 / 授权中心 10 / 文件生成中心 3 / 计划任务中心 4）+ 边缘组（云服务 storage 2 / 网络与消息 INP 3）+ 概览 + 平台管理。`KNOWN_HREFS` 由 `PORTAL_NAV` 自动注册，无需独立改白名单。

- [ ] **Step 1: 重写 `PORTAL_NAV` 的 4 大中心 + 边缘组段**

替换 `PORTAL_NAV` 中 `devops`/`calc`/`grant`/`network` 4 组为：

```js
{
  key: 'comm',
  label: '通信中心',
  children: [
    { key: 'sms-home', label: '短信服务概览', href: '/devops/sms/home' },
    { key: 'sms-sign', label: '短信签名', href: '/devops/sms/sign' },
    { key: 'sms-template', label: '短信模板', href: '/devops/sms/template' },
    { key: 'sms-app', label: '短信应用', href: '/devops/sms/application' },
    { key: 'sms-send', label: '推送测试', href: '/devops/sms/send' },
    { key: 'sms-record', label: '发送记录', href: '/devops/sms/record' },
    { key: 'ses-domain', label: '邮件域名', href: '/devops/ses/domain' },
    { key: 'ses-account', label: '邮件账户', href: '/devops/ses/account' },
    { key: 'ses-records', label: '邮件记录', href: '/devops/ses/records' },
    { key: 'push-channel', label: '推送通道', href: '/comm/msg-push/channel' },
    { key: 'push-consumer', label: '授权受众', href: '/comm/msg-push/consumer' },
    { key: 'push-record', label: '推送记录', href: '/comm/msg-push/record' },
  ],
},
{
  key: 'auth-center',
  label: '授权中心',
  children: [
    { key: 'developer-open', label: '开放平台', href: '/developer' },
    { key: 'grant-list', label: '授权集中管理', href: '/grant/list' },
    { key: 'grant-group', label: '授权分组', href: '/grant/group' },
    { key: 'app-list', label: '应用管理', href: '/applications/list' },
    { key: 'app-clients', label: '客户端管理', href: '/applications/clients' },
    { key: 'app-authorizes', label: '开发者管理', href: '/applications/authorizes' },
    { key: 'eiam-product', label: '企业 IAM 产品', href: '/user/eiam/product' },
    { key: 'eiam-group', label: '企业 IAM 组', href: '/user/eiam/group' },
    { key: 'eiam-endpoint', label: '企业 IAM 端点', href: '/user/eiam/endpoint' },
  ],
},
{
  key: 'file-gen',
  label: '文件生成中心',
  children: [
    { key: 'files-task', label: '文档生成任务', href: '/files/generate/task' },
    { key: 'report-template', label: '模板设计', href: '/report/template/list' },
    { key: 'report-record', label: '数据生成', href: '/report/record/list' },
  ],
},
{
  key: 'scheduler-center',
  label: '计划任务中心',
  children: [
    { key: 'scheduler-home', label: '计划任务', href: '/calc/scheduler/home' },
    { key: 'scheduler-registry', label: '执行客户端', href: '/calc/scheduler/registry' },
    { key: 'scheduler-group', label: '执行组', href: '/calc/scheduler/execute_group' },
    { key: 'backup-database', label: '数据库备份', href: '/calc/backup/database' },
  ],
},
{
  key: 'cloud',
  label: '云服务',
  children: [
    { key: 'storage-endpoint', label: '存储节点', href: '/devops/storage/endpoint' },
    { key: 'storage-buckets', label: '存储桶', href: '/devops/storage/buckets' },
  ],
},
{
  key: 'network',
  label: '网络与消息',
  children: [
    { key: 'inp-domain', label: '穿透域名', href: '/network/inp/domain' },
    { key: 'inp-port', label: '端口转发', href: '/network/inp/port' },
    { key: 'inp-client', label: '网络终端', href: '/network/inp/client' },
  ],
},
```

（`overview` 与 `manage` 组保持不变，置于数组首尾。）

- [ ] **Step 2: 更新 `GROUP_ORDER` 与 `GROUP_KEYWORD_RULES`、`MODULE_GROUP_LABELS`**

`GROUP_ORDER` 在「云服务」前插入 `['通信中心','授权中心','文件生成中心','计划任务中心']`。

`GROUP_KEYWORD_RULES` 增加 4 大中心规则（保留旧规则兜底）：
```js
{ label: '通信中心', keywords: ['短信','邮件','通讯服务','推送','msg-push'] },
{ label: '授权中心', keywords: ['授权','应用管理','开发者','eiam','开放平台'] },
{ label: '文件生成中心', keywords: ['文档生成','模板设计','数据生成','报表'] },
{ label: '计划任务中心', keywords: ['计划任务','调度','执行客户端','执行组','备份'] },
```

`MODULE_GROUP_LABELS` 增加后端 group 字段映射（保留旧值向后兼容）：
```js
comm: '通信中心', message: '通信中心', sms: '通信中心',
auth: '授权中心', iam: '授权中心', grant: '授权中心',
file: '文件生成中心', report: '文件生成中心',
scheduler: '计划任务中心', calc: '计划任务中心', backup: '计划任务中心',
```

- [ ] **Step 3: 跑 portalNav 回归测试**

Run: `npm test -- --run src/__tests__/portal-nav.test.js`
Expected: 现有断言中 `labels).toContain('消息中心')` 等可能变化，需按 Task 6 更新。本步先确认无运行时崩溃。

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 3: 新增 /manage/message/template 页（全 CRUD）

**Files:**
- Create: `app/(portal)/(admin)/manage/message/template/page.jsx`

**Interfaces:**
- Consumes: `getTemplateList`/`createTemplate`/`updateTemplate`/`activateTemplate`/`previewTemplate`/`getTemplateVersionList`（`@/lib/apis`）；`AdminCredGuard`、`useAdminCred`、`DataGrid`、`ConfirmDialog`/`useConfirm`、`ModalRoot` 等（`@/components`、`@/lib/useAdminCred`）；`useQuery`/`useMutation`（`@/lib/query`）；`Button`/`Spinner`/`Alert`/`Input`/`TextArea`（`@heroui/react`、`@/components/FormControls`）。
- Produces: 路由 `/manage/message/template`（消息中心模板管理页）。

对齐 `/manage/alert` 完整模式（L1-292），字段参照 apigate `TemplateController`。

- [ ] **Step 1: 创建页面骨架**

```jsx
'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import { getTemplateList, createTemplate, updateTemplate, activateTemplate, previewTemplate } from '@/lib/apis';
```

- [ ] **Step 2: 实现列表 + 新增/编辑 + 激活/预览**

仿 alert 页：`listQuery`（`getTemplateList`，`enabled: hasCred`，分页 keyword + pageNumber/pageSize）；`saveMutation`（create/update）；`activateMutation`（`activateTemplate`，经 `ConfirmDialog`）；`previewMutation`（`previewTemplate`，结果 `Modal` 展示）。columns 含 id/name/type/status/created_at + 操作列（编辑/激活/预览/删除若无）。

- [ ] **Step 3: 凭据缺失降级 + ConfirmDialog**

`if (missing) return <div><PageHeader .../><AdminCredGuard/></div>`；底部挂 `<ConfirmDialog .../>`（仿 alert L281-289）。

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 4: 新增 /manage/message/channel 页（全 CRUD + 启停 + 测试）

**Files:**
- Create: `app/(portal)/(admin)/manage/message/channel/page.jsx`

**Interfaces:**
- Consumes: `getChannelList`/`createChannel`/`updateChannel`/`deleteChannel`/`testChannel`/`setChannelStatus`（`@/lib/apis`，`setChannelStatus` 由 Task 1 提供）。
- Produces: 路由 `/manage/message/channel`。

- [ ] **Step 1: 创建页面（对齐 Task 3 模式）**

列表 `getChannelList`；新增/编辑 `saveMutation`（create/update）；`deleteMutation`（`deleteChannel`，ConfirmDialog danger）；`testMutation`（`testChannel`）；`statusMutation`（`setChannelStatus`，启停开关，经 ConfirmDialog）。

- [ ] **Step 2: 凭据缺失降级 + ConfirmDialog**

同 Task 3 Step 3。

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 5: 新增 /manage/message/webhook 页（全 CRUD + 订阅 + 启停 + 测试）

**Files:**
- Create: `app/(portal)/(admin)/manage/message/webhook/page.jsx`

**Interfaces:**
- Consumes: `getWebhookList`/`subscribeWebhook`/`updateWebhook`/`deleteWebhook`/`testWebhook`/`setWebhookStatus`（`@/lib/apis`，`setWebhookStatus` 由 Task 1 提供）。
- Produces: 路由 `/manage/message/webhook`。

- [ ] **Step 1: 创建页面（对齐 Task 3 模式）**

列表 `getWebhookList`；新增（订阅）`subscribeWebhook`；编辑 `updateWebhook`；删除 `deleteWebhook`（ConfirmDialog danger）；测试 `testWebhook`；启停 `setWebhookStatus`（ConfirmDialog）。

- [ ] **Step 2: 凭据缺失降级 + ConfirmDialog**

同 Task 3 Step 3。

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 6: 新增 /manage/message/record 页（只读列表 + 统计）

**Files:**
- Create: `app/(portal)/(admin)/manage/message/record/page.jsx`

**Interfaces:**
- Consumes: `getMessageRecordList`（`@/lib/apis`）。
- Produces: 路由 `/manage/message/record`。

- [ ] **Step 1: 创建只读列表页**

`getMessageRecordList`（`/admin/message/record/list`，分页 + keyword 筛选），无 mutation。columns 参照 apigate `MessageStatsService.RecordList` 返回字段（发送记录：channel/template/status/created_at 等）。顶部可加统计卡片（若端点返回汇总）。

- [ ] **Step 2: 凭据缺失降级**

同 Task 3 Step 3（record 页无 ConfirmDialog，纯列表）。

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 7: ADMIN_NAV_GROUPS 加「消息中心」组

**Files:**
- Modify: `src/lib/portalNav.js`（`ADMIN_NAV_GROUPS` L374-418 末尾）

- [ ] **Step 1: 追加「消息中心」组**

```js
{
  key: 'message',
  label: '消息中心',
  children: [
    { key: 'msg-template', label: '消息模板', href: '/manage/message/template' },
    { key: 'msg-channel', label: '通道管理', href: '/manage/message/channel' },
    { key: 'msg-webhook', label: 'Webhook', href: '/manage/message/webhook' },
    { key: 'msg-record', label: '发送记录', href: '/manage/message/record' },
  ],
},
```

- [ ] **Step 2: 验证 4 个新 href 进 `KNOWN_HREFS`**

`KNOWN_HREFS` 仅由 `PORTAL_NAV` + `HEADER_USER_GROUPS` 自动注册，`ADMIN_NAV_GROUPS` 不在注册链。需确认 `/manage/message/*` 可达——检查 `isKnownPortalHref` 对 `/manage/message/template` 的判定。若返回 false，需在 `PORTAL_NAV.manage.children` 或 `KNOWN_DYNAMIC_PREFIXES` 补注册（最小改动：在 `PORTAL_NAV` 的 `manage` 组 children 追加 4 项，或加 `/manage/message` 进 `KNOWN_DYNAMIC_PREFIXES`）。

Run: `node` 验证或 `npm test -- --run src/__tests__/portal-nav.test.js`

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 8: 回归 portalNav / portal-sidebar 断言

**Files:**
- Modify: `src/__tests__/portal-nav.test.js`（分组断言）
- （视变化）`src/__tests__/portal-sidebar.test.jsx`（侧栏渲染断言）

- [ ] **Step 1: 更新 `portal-nav.test.js` 分组断言**

`ADMIN_NAV_GROUPS` 断言（L61-67）需加入 `'消息中心'`（现 5 组 → 6 组）。`PORTAL_NAV` 相关断言按 4 大中心 + 边缘组更新。`buildPortalNavGroups` 的 mock 菜单若 group 值需对应新中心名，同步 mock。

- [ ] **Step 2: 跑全量 vitest**

Run: `npm test`
Expected: 全绿。

- [ ] **Step 3: 跑 next build**

Run: `npm run build`
Expected: 通过（4 个新页 + portalNav 改动无编译错误）。

archived-with: 2026-12-30-consolidate-four-domains
---

## Task 9: 记录 apigate 后端 group 字段同步约定

**Files:**
- Modify: `openspec/changes/consolidate-four-domains/tasks.md`（标记 apigate 协作为待办，非本仓库代码改动）

- [ ] **Step 1: 在 tasks.md 标注 apigate 侧约定**

记录：apigate `tb_menus` 对应菜单行 `group` 字段需同步为「通信中心/授权中心/文件生成中心/计划任务中心」（或保留 code 经 `MODULE_GROUP_LABELS` 映射）。本仓库不动 apigate，仅留档。

archived-with: 2026-12-30-consolidate-four-domains
---

## Self-Review 检查清单

- 四大中心清单（Task 2）与 Design Doc §1.1 表格一致（通信 12 / 授权 10 / 文件生成 3 / 计划任务 4 / 云服务 2 / 网络与消息 3）
- 4 个消息中心页（Task 3-6）端点与 `apis.js` L169-188 + Task 1 补的 2 个 status 一致
- `setChannelStatus`/`setWebhookStatus`（Task 1）被 Task 4/5 消费，命名一致
- URL 零变更：所有 `href` 均为既有已实现路由，无新 URL 引入
- per-task 无 `git commit` 步骤（提交策略见 Global Constraints，change 级一次提交）
