## Context

后端 `apigate.hottol.com` 已实现报表模板模块，前端 `iam.hottol.com` 使用 class component + antd + `HttpPost` 的固定模式。需要适配后端 8 个 API 端点，提供模板设计、数据录入、生成、下载的完整管理流程。本模块与现有 `XlsGenerateTask.js`（文件生成任务）业务相近，可参考其页面范式。

## Goals / Non-Goals

**Goals:**
- 提供模板 CRUD 管理界面（列表、搜索、新建、编辑、删除）
- 提供模板 JSON 配置编辑器（Header/Body/Footer）
- 提供业务数据录入、编辑
- 提供 Excel 生成与云端文件下载
- 遵循仓库既有编码规范（class component、`* as UI`、`HttpPost`、`var that = this`）

**Non-Goals:**
- 不做可视化拖拽式的模板设计器（首期用 JSON 文本编辑）
- 不做管理端 `/admin/report/*` 全平台管理界面（后端只读接口，本期不做前端展示）
- 不做前端本地文件缓存/离线下载

## Decisions

### 1. 页面划分：两个独立页面模块
**决策**：新建 `src/pages/Services/Report/` 目录，含 `TemplateList.js` 与 `RecordList.js` 两个页面，独立路由。

**备选**：单页 Tabs 切换。**理由**：后端菜单已分开「模板设计」与「数据生成」两个菜单项（`report-template-design` / `report-data-generate`），各自独立路由更贴合现有菜单结构。`RecordList` 通过 URL 参数 `template_id` 可被模板列表页跳转并预选模板。

### 2. 模板配置编辑：JSON 文本 + 示例
**决策**：编辑弹窗用 3 个 `UI.Input.TextArea` 分别编辑 `header_json` / `body_json` / `footer_json`，提供 JSON 结构示例提示。

**备选**：可视化表格编辑器。**理由**：后端 JSON schema 固定（Header/Footer 为 rows/cells，Body 为 columns），首期以 JSON 文本为准，降低复杂度；可视化编辑器列入非目标。

**风险**：用户可能填错 JSON → 后端 `json.Unmarshal` 失败时静默跳过该区块，不报错。**缓解**：前端提交前用 `JSON.parse` 校验，非法时提示。

### 3. 生成/下载交互
**决策**：
- 「生成」调用 `report/generate`（传 `record_id`、`variables`），成功后刷新列表展示 `file_url`。
- 「下载」调用 `report/download`，后端 302 重定向到云端 URL。前端用 `<a href="record.file_url" target="_blank">` 直接打开；`file_url` 为空时先调用生成再打开。

**备选**：前端自行拼接 URL。**理由**：后端 `report/download` 已处理 `force_regenerate` 逻辑，直接复用后端能力。

### 4. API 封装命名
**决策**：在 `apis.js` 中新增 6 个具名函数，路径与后端 controller 注解一致。命名遵循仓库风格（`reportTemplateCreate` / `reportTemplateList` 等）。

## Risks / Trade-offs

- [后端模板删除时关联记录未级联处理] → 本期删除仅删除模板，记录保留；如后端有约束错误，提交时提示即可
- [`report/download` 302 跨域/新标签页被拦截] → 使用 `<a target="_blank">` 触发浏览器原生下载，避免前端 fetch 处理重定向
- [JSON 语法错误静默失败] → 前端提交前 `JSON.parse` 前置校验，杜绝非法 JSON 入库
- [列表分页字段命名差异] → 严格按后端 `{total, currpage, pageSize, data}` 结构读取，参考既有页面 `XlsGenerateTask.js`

## Migration Plan

1. 前端新增 API 封装 + 2 个页面 + 路由；后端接口已就绪，无需迁移
2. 依赖前端菜单 `InitReportTemplateMenus`（后端已接入）提供入口

## Open Questions

- 是否需要在线预览生成的 Excel（`view.officeapps.live.com`）？本期未纳入，可后续追加