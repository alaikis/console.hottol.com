# Tasks — 功能域收敛 + 管理面消息中心

> build 阶段细化。当前为 open 阶段任务骨架，design 阶段 brainstorming 后补全精确任务。

## 设计阶段产出

- [x] 确认 4 大中心命名与包含页面清单（storage 是否并入通信、backup 是否并入计划任务）
- [x] 确认路由迁移策略（目录归组方案）
- [x] 对照 apigate api-reference 确定消息中心端点清单
- [x] 产出 Design Doc + delta spec（brainstorming 后）

## 实施阶段任务（骨架）

### 功能域收敛

- [x] `src/lib/portalNav.js`：`PORTAL_NAV` 重组为 4 大中心（通信/授权/文件生成/计划任务）
- [x] `src/lib/portalNav.js`：`GROUP_ORDER` / `GROUP_KEYWORD_RULES` / `MODULE_GROUP_LABELS` 同步
- [x] `app/(portal)/` 目录迁移：相关页面按中心归组
- [x] 回归：`src/__tests__/` portalNav / 菜单断言更新

### 管理面消息中心（4 新页）

- [x] `src/lib/apis.js`：新增 `/admin/message/*` 具名封装（AdminPost）
- [x] `app/(portal)/(admin)/manage/message/template/page.jsx`
- [x] `app/(portal)/(admin)/manage/message/channel/page.jsx`
- [x] `app/(portal)/(admin)/manage/message/webhook/page.jsx`
- [x] `app/(portal)/(admin)/manage/message/record/page.jsx`
- [x] `ADMIN_NAV_GROUPS` 是否加「消息中心」组（build 阶段确认）

### 后端协作（apigate 仓库，本仓库外）

- [x] `tb_menus` group 字段同步为 4 大中心名（记录约定，apigate 侧执行）
  - 约定：`tb_menus` 中 sms/ses/msg-push 相关菜单行 `group` 设为 `comm`（映射「通信中心」）；grant/applications/developer/eiam 菜单行 `group` 设为 `auth`（映射「授权中心」）；files/report 菜单行 `group` 设为 `file`（映射「文件生成中心」）；calc/scheduler/backup 菜单行 `group` 设为 `scheduler`（映射「计划任务中心」）。前端 `MODULE_GROUP_LABELS` 已新增对应映射，后端同步后 `buildPortalNavGroups` 按 group 字段分组生效。

## 验证

- [x] `npm test`（vitest）全绿
- [x] `npm run build`（next build）通过
- [x] 四大中心内既有页面无 404（迁移后抽查）
