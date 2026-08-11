## Why

后端已实现通用报表模板模块（`tb_report_template` + `tb_report_record` + Excelize 渲染引擎），具备模板 JSON 配置、数据录入、Excel 生成并上传云端的能力。前端缺少管理界面，商户无法通过控制台设计模板、录入数据、生成和下载文件。

## What Changes

- **新增模板列表页**：分页展示模板、搜索、新建/编辑/删除
- **新增模板编辑弹窗**：配置模板名称、编码、Header/Body/Footer JSON
- **新增数据记录列表页**：按模板关联展示记录、搜索、录入/编辑/生成/下载
- **新增数据录入弹窗**：选择模板、填写业务数据 JSON
- **新增 API 封装**：6 个 API 函数注册到 `apis.js`
- **新增路由注册**：两条路由路径

## Capabilities

### New Capabilities
- `report-template-frontend`: 报表模板模块的前端管理界面，涵盖模板设计、数据录入、Excel 生成与下载

### Modified Capabilities
- 无

## Impact

- 新增 2 个页面文件：`src/pages/Services/Report/TemplateList.js`、`src/pages/Services/Report/RecordList.js`
- 修改 2 个文件：`src/utils/apis.js`（+6 个 API 封装）、`src/routes/router.js`（+2 条路由）
- 新增 API 端点：`report/template/create`、`report/template/list`、`report/template/detail`、`report/template/delete`、`report/record/create`、`report/record/list`、`report/generate`、`report/download`