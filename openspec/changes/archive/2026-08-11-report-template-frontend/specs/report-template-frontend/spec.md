## ADDED Requirements

### Requirement: 模板列表管理
系统 SHALL 提供报表模板列表页，支持分页展示、按名称搜索、新建、编辑、删除模板。

#### Scenario: 加载模板列表
- **WHEN** 用户打开模板列表页
- **THEN** 系统调用 `report/template/list` 展示模板表格及分页

#### Scenario: 搜索模板
- **WHEN** 用户输入名称并点击搜索
- **THEN** 系统按名称过滤并刷新列表

#### Scenario: 新建模板
- **WHEN** 用户点击新建并提交名称、编码及 Header/Body/Footer JSON
- **THEN** 系统校验 JSON 合法后调用 `report/template/create` 创建模板并刷新列表

#### Scenario: 编辑模板
- **WHEN** 用户点击编辑并修改模板 JSON 配置
- **THEN** 系统调用 `report/template/create`（携带 id）更新模板并刷新列表

#### Scenario: 删除模板
- **WHEN** 用户点击删除并确认
- **THEN** 系统调用 `report/template/delete` 删除模板并刷新列表

### Requirement: 模板 JSON 配置校验
系统 SHALL 在提交模板前使用 `JSON.parse` 校验 Header/Body/Footer JSON 的合法性，非法 JSON 不允许提交。

#### Scenario: 非法 JSON 提交
- **WHEN** 用户提交的 JSON 字符串无法被解析
- **THEN** 系统提示错误且不调用创建/更新接口

### Requirement: 数据记录管理
系统 SHALL 提供数据记录列表页，支持选择模板、编辑业务数据、生成 Excel 与下载。

#### Scenario: 录入数据
- **WHEN** 用户选择模板并填写业务数据 JSON
- **THEN** 系统调用 `report/record/create` 保存记录并刷新列表

#### Scenario: 生成 Excel
- **WHEN** 用户在记录上点击生成
- **THEN** 系统调用 `report/generate` 触发后端渲染上传，成功后更新记录的文件 URL

#### Scenario: 下载文件
- **WHEN** 记录已有 file_url 且用户点击下载
- **THEN** 系统在新标签页打开云端文件链接

#### Scenario: 无文件先生成再下载
- **WHEN** 记录的 file_url 为空且用户点击下载
- **THEN** 系统先调用 `report/generate` 生成后再打开文件链接

### Requirement: API 封装
系统 SHALL 在 `apis.js` 中封装模板与记录的 8 个后端创建/查询/生成/下载端点，供页面复用。

#### Scenario: API 函数可用
- **WHEN** 页面调用 `api.reportTemplateList` 等封装函数
- **THEN** 发起对应后端 POST 请求并返回响应供 `resp.data.code === 200` 判定