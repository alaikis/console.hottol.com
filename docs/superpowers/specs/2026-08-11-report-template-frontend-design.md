---
impetus_change: report-template-frontend
role: technical-design
canonical_spec: openspec
archived-with: report-template-frontend
status: archived
---

# 报表模板模块前端设计文档

## 页面结构

| 路由 | 页面 | 功能 |
|------|------|------|
| `/report/template/list` | `TemplateList.js` | 模板 CRUD 列表 |
| `/report/record/list` | `RecordList.js` | 数据录入、生成、下载 |

`RecordList` 通过 `?template_id=N` 接收模板列表页跳转，预选模板。

## 数据流

```
TemplateList.js                 RecordList.js
  │ report/template/list          │ report/record/list
  │ report/template/create        │ report/record/create
  │ report/template/detail        │ report/generate
  │ report/template/delete        │ report/download
  │                               │
  └─── HttpPost(url, params) ─────┘
            │
            ▼
      request.js (Axios)
            │
            ▼
      api.hottol.com/iam
```

## 模板编辑弹窗

| 字段 | 组件 | 校验 |
|------|------|------|
| 名称 | `UI.Input` | `required` |
| 编码 | `UI.Input` | `required` |
| Header JSON | `UI.Input.TextArea(rows=6)` | `JSON.parse` |
| Body JSON | `UI.Input.TextArea(rows=6)` | `JSON.parse` |
| Footer JSON | `UI.Input.TextArea(rows=6)` | `JSON.parse` |

## 数据录入弹窗

| 字段 | 组件 | 说明 |
|------|------|------|
| 模板 | `UI.Select` | 从 `report/template/list` 加载 |
| 数据 JSON | `UI.Input.TextArea(rows=8)` | 直接提交 JSON |

## 生成与下载

| 操作 | 调用 | 后处理 |
|------|------|--------|
| 生成 | `report/generate` | 更新 `file_url` 列，提示成功 |
| 下载 | 新标签页打开 `file_url` | 为空时先调用生成再打开 |

## 风险与缓解

- JSON 语法错误 → 前端 `JSON.parse` 前置校验，阻止非法提交
- 302 下载被拦截 → `<a target="_blank">` 触发浏览器原生下载
- 分页字段兼容 → 按后端 `{total, currpage, pageSize, data}` 读取

## 文件清单

| 文件 | 操作 |
|------|------|
| `src/utils/apis.js` | +8 个 API 封装 |
| `src/pages/Services/Report/TemplateList.js` | 新建 |
| `src/pages/Services/Report/RecordList.js` | 新建 |
| `src/routes/router.js` | +2 条路由 |