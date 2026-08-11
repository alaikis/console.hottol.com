## 1. API 封装

- [x] 1.1 在 `src/utils/apis.js` 中新增 8 个 API 封装函数：`reportTemplateCreate`、`reportTemplateList`、`reportTemplateDetail`、`reportTemplateDelete`、`reportRecordCreate`、`reportRecordList`、`reportGenerate`、`reportDownload`

## 2. 模板列表页

- [x] 2.1 新建 `src/pages/Services/Report/TemplateList.js`：class component，`componentDidMount` 加载列表
- [x] 2.2 实现搜索表单（`name` 字段）+ 分页 Table（ID/名称/编码/创建时间/操作列）
- [x] 2.3 实现新建/编辑弹窗 Modal：名称、编码、Header JSON（TextArea）、Body JSON（TextArea）、Footer JSON（TextArea）
- [x] 2.4 实现提交前 `JSON.parse` 校验，非法 JSON 提示不提交
- [x] 2.5 实现删除确认 + 刷新列表
- [x] 2.6 列表操作列添加「数据录入」按钮，跳转到 `RecordList` 页并携带 `template_id` 参数

## 3. 数据记录列表页

- [x] 3.1 新建 `src/pages/Services/Report/RecordList.js`：class component，加载记录列表
- [x] 3.2 实现搜索表单（`template_id` Select 选择模板）+ 分页 Table（ID/模板名称/数据JSON/文件URL/操作列）
- [x] 3.3 实现数据录入弹窗：模板选择 Select、业务数据 JSON TextArea
- [x] 3.4 实现「生成」按钮：调用 `report/generate`，成功后刷新 + 提示
- [x] 3.5 实现「下载」按钮：`file_url` 存在时直接打开新标签页，为空时先生成再打开

## 4. 路由与菜单

- [x] 4.1 在 `src/routes/router.js` 注册两条路由：`/report/template/list` → TemplateList、`/report/record/list` → RecordList
- [x] 4.2 确认后端菜单初始化已提供「模板设计」和「数据生成」菜单入口（`InitReportTemplateMenus`）