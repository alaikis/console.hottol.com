---
change: report-template-frontend
archived-with: report-template-frontend
design-doc: docs/superpowers/specs/2026-08-11-report-template-frontend-design.md
base-ref: 28f2b47a4053bf10593d57a0b321fba234ec4802
---

# 报表模板前端 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现报表模板模块的前端管理界面，包括模板 CRUD、数据录入、Excel 生成与下载

**Architecture:** 2 个独立页面（`TemplateList.js` + `RecordList.js`）通过 `HttpPost` 调用后端 8 个 API 端点；模板编辑/数据录入通过 antd Modal 弹窗实现；`RecordList` 通过 `?template_id=N` URL 参数接收模板列表跳转

**Tech Stack:** React 19.1 class component, antd 5.23, Axios 1.7.9

## Global Constraints

- 使用 `import * as UI from 'antd'` 全量导入，使用 `UI.Button`、`UI.Table`、`UI.Modal` 等
- 使用 `var that = this` 捕获组件实例，不实用箭头函数改写历史模式
- API 路径不带前导 `/`，`HttpPost` 自动拼接 `apiUrl`
- 成功判定：`resp.data.code === 200`
- 分页响应结构：`{total, currpage, pageSize, data}`
- 提交前必须 `JSON.parse` 校验 JSON 字段，非法时阻止提交
- 菜单由后端 `InitReportTemplateMenus` 初始化，前端不额外注册

---

### Task 1: API 封装

**Files:**
- Modify: `src/utils/apis.js`（末尾新增 8 个函数）

**Interfaces:**
- Consumes: `HttpPost` from `src/utils/request.js`
- Produces: `api.reportTemplateCreate`, `api.reportTemplateList`, `api.reportTemplateDetail`, `api.reportTemplateDelete`, `api.reportRecordCreate`, `api.reportRecordList`, `api.reportGenerate`, `api.reportDownload`

- [ ] **Step 1: 在 apis.js 末尾新增 8 个 API 封装函数**

```js
    /**
     * 报表模板创建/编辑
     * @param {*} params
     */
    reportTemplateCreate: function(params) {
        return HttpPost("report/template/create", params)
    },
    /**
     * 报表模板列表
     * @param {*} params
     */
    reportTemplateList: function(params) {
        return HttpPost("report/template/list", params)
    },
    /**
     * 报表模板详情
     * @param {*} params
     */
    reportTemplateDetail: function(params) {
        return HttpPost("report/template/detail", params)
    },
    /**
     * 报表模板删除
     * @param {*} params
     */
    reportTemplateDelete: function(params) {
        return HttpPost("report/template/delete", params)
    },
    /**
     * 报表数据记录创建/编辑
     * @param {*} params
     */
    reportRecordCreate: function(params) {
        return HttpPost("report/record/create", params)
    },
    /**
     * 报表数据记录列表
     * @param {*} params
     */
    reportRecordList: function(params) {
        return HttpPost("report/record/list", params)
    },
    /**
     * 报表生成 Excel
     * @param {*} params
     */
    reportGenerate: function(params) {
        return HttpPost("report/generate", params)
    },
    /**
     * 报表下载
     * @param {*} params
     */
    reportDownload: function(params) {
        return HttpPost("report/download", params)
    }
```

---

### Task 2: 模板列表页

**Files:**
- Create: `src/pages/Services/Report/TemplateList.js`
- Modify: `src/routes/router.js`

**Interfaces:**
- Consumes: `apis.reportTemplate*` from Task 1
- Produces: 模板列表页，含搜索/分页/新建/编辑/删除/跳转数据录入

- [ ] **Step 1: 创建目录并编写 TemplateList.js**

```js
/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2026/08/11
 */
import React, { Component } from 'react'
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import apis from '../../../utils/apis'
import dayjs from 'dayjs'
import { LoadingEnded, LoadingStart } from '../../../utils/loading'

export default class TemplateList extends Component {
  constructor() {
    super()
    this.state = {
      tableData: [],
      paging: { total: 0, pageNumber: 1, pageSize: 20 },
      tableLoad: false,
      searchKey: {},
      editShow: false,
      editCurr: {},
      submitting: false,
    }
  }

  componentDidMount() {
    this.tableDataSync(1)
  }

  tableDataSync(pageNumber) {
    var that = this
    var para = {}
    para.pageNumber = pageNumber || 1
    para.pageSize = 20
    that.setState({ tableLoad: true })
    Object.assign(para, that.state.searchKey)
    apis.reportTemplateList(para).then(function(resp) {
      that.setState({ tableLoad: false })
      that.setState({
        tableData: resp.data.data.data || [],
        paging: { total: resp.data.data.total, pageNumber: pageNumber || 1, pageSize: 20 }
      })
    })
  }

  makeSearch(params) {
    this.setState({ searchKey: params })
    var that = this
    setTimeout(function() { that.tableDataSync(1) }, 200)
  }

  handleEdit(row) {
    this.setState({ editCurr: row || {}, editShow: true })
  }

  handleDelete(id) {
    var that = this
    UI.Modal.confirm({
      title: '确认删除',
      content: '删除后不可恢复，确定要删除此模板吗？',
      onOk: function() {
        apis.reportTemplateDelete({ id: id }).then(function(resp) {
          if (resp.data.code === 200) {
            UI.message.success('删除成功')
            that.tableDataSync(that.state.paging.pageNumber)
          } else {
            UI.message.error(resp.data.msg || '删除失败')
          }
        })
      }
    })
  }

  handleSubmit(params) {
    var that = this
    var jsonFields = ['header_json', 'body_json', 'footer_json']
    for (var i = 0; i < jsonFields.length; i++) {
      var key = jsonFields[i]
      if (params[key]) {
        try {
          JSON.parse(params[key])
        } catch (e) {
          UI.message.error(key + ' JSON 格式错误，请检查')
          return
        }
      }
    }
    that.setState({ submitting: true })
    if (that.state.editCurr.id) {
      params.id = that.state.editCurr.id
    }
    apis.reportTemplateCreate(params).then(function(resp) {
      that.setState({ submitting: false })
      if (resp.data.code === 200) {
        UI.message.success(that.state.editCurr.id ? '更新成功' : '创建成功')
        that.setState({ editShow: false, editCurr: {} })
        that.tableDataSync(that.state.paging.pageNumber)
      } else {
        UI.message.error(resp.data.msg || '操作失败')
      }
    })
  }

  render() {
    var that = this
    var columns = [
      { title: 'ID', dataIndex: 'id', width: 60 },
      { title: '名称', dataIndex: 'name' },
      { title: '编码', dataIndex: 'code' },
      {
        title: '创建时间', dataIndex: 'created_at',
        render: function(v) { return dayjs(v).format('YYYY-MM-DD HH:mm') }
      },
      {
        title: '操作', key: 'id', fixed: 'right',
        render: function(value, row) {
          return (
            <span>
              <UI.Button type="link" onClick={() => that.handleEdit(row)}>编辑</UI.Button>
              <UI.Button type="link" danger onClick={() => that.handleDelete(row.id)}>删除</UI.Button>
              <UI.Button type="link" onClick={() => {
                window.location.href = '/report/record/list?template_id=' + row.id
              }}>数据录入</UI.Button>
            </span>
          )
        }
      }
    ]
    return (
      <div>
        <PageHeader title="模板设计" subTitle="设计报表模板的 Header/Body/Footer 配置" />
        <UI.Card>
          <div style={{ marginTop: '22px' }}>
            <UI.Form onFinish={that.makeSearch} layout="inline">
              <UI.Form.Item label="名称" name="name__contains">
                <UI.Input placeholder="模板名称" />
              </UI.Form.Item>
              <UI.Form.Item>
                <UI.Button type="primary" htmlType="submit">快速搜索</UI.Button>
                <UI.Button style={{ marginLeft: 8 }} onClick={() => that.handleEdit(null)}>新建模板</UI.Button>
              </UI.Form.Item>
            </UI.Form>
          </div>
        </UI.Card>
        <div style={{ marginTop: '22px' }}>
          <UI.Table
            rowKey="id"
            dataSource={that.state.tableData}
            columns={columns}
            loading={that.state.tableLoad}
            pagination={{
              total: that.state.paging.total,
              defaultPageSize: 20,
              defaultCurrent: that.state.paging.pageNumber,
              onChange: function(page) { that.tableDataSync(page) }
            }}
          />
        </div>
        <UI.Modal
          open={that.state.editShow}
          title={that.state.editCurr.id ? '编辑模板' : '新建模板'}
          onCancel={() => that.setState({ editShow: false, editCurr: {} })}
          footer={null} destroyOnClose
        >
          <UI.Form onFinish={that.handleSubmit} labelCol={{ span: 24 }} labelAlign="left"
            initialValues={that.state.editCurr}>
            <UI.Form.Item label="名称" name="name" rules={[{ required: true, message: '请输入模板名称' }]}>
              <UI.Input placeholder="模板名称" />
            </UI.Form.Item>
            <UI.Form.Item label="编码" name="code" rules={[{ required: true, message: '请输入模板编码' }]}>
              <UI.Input placeholder="唯一编码，如 invoice_report" />
            </UI.Form.Item>
            <UI.Form.Item label="Header JSON" name="header_json" help='{"rows":[{"cells":[{"value":"标题","style":"title","colspan":3}]}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"rows":[{"cells":[{"value":"标题","style":"title","colspan":3}]}]}' />
            </UI.Form.Item>
            <UI.Form.Item label="Body JSON" name="body_json" help='{"columns":[{"key":"name","label":"名称","width":20,"align":"left"}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"columns":[{"key":"name","label":"名称","width":20,"align":"left"}]}' />
            </UI.Form.Item>
            <UI.Form.Item label="Footer JSON" name="footer_json" help='{"rows":[{"cells":[{"value":"制单人：{{user}}","style":"footer-label"}]}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"rows":[{"cells":[{"value":"制单人：{{user}}","style":"footer-label"}]}]}' />
            </UI.Form.Item>
            <UI.Form.Item>
              <UI.Button htmlType="submit" loading={that.state.submitting} type="primary" block>立即提交</UI.Button>
            </UI.Form.Item>
          </UI.Form>
        </UI.Modal>
      </div>
    )
  }
}
```

- [ ] **Step 2: 在 router.js 中注册路由**

在 `router.js` 末尾 `]` 前添加：

```js
    {
        path: '/report',
        exact: false,
        children: [
            {
                path: '/report/template/list',
                element: <TemplateList />,
                exact: true
            },
            {
                path: '/report/record/list',
                element: <RecordList />,
                exact: true
            }
        ]
    }
```

在 `router.js` 顶部 import 区域添加：

```js
import TemplateList from '../pages/Services/Report/TemplateList'
import RecordList from '../pages/Services/Report/RecordList'
```

---

### Task 3: 数据记录列表页

**Files:**
- Create: `src/pages/Services/Report/RecordList.js`

**Interfaces:**
- Consumes: `apis.reportRecord*`, `apis.reportTemplateList`, `apis.reportGenerate` from Task 1
- Produces: 数据记录列表页，含模板选择/数据录入/生成/下载

- [ ] **Step 1: 创建 RecordList.js**

```js
/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2026/08/11
 */
import React, { Component } from 'react'
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import apis from '../../../utils/apis'
import dayjs from 'dayjs'

export default class RecordList extends Component {
  constructor() {
    super()
    this.state = {
      tableData: [],
      paging: { total: 0, pageNumber: 1, pageSize: 20 },
      tableLoad: false,
      searchKey: {},
      editShow: false,
      editCurr: {},
      submitting: false,
      templateList: [],
      templateId: null,
    }
  }

  componentDidMount() {
    var that = this
    var params = new URLSearchParams(window.location.search)
    var tid = params.get('template_id')
    if (tid) {
      that.setState({ templateId: tid })
    }
    this.loadTemplates()
    this.tableDataSync(1)
  }

  loadTemplates() {
    var that = this
    apis.reportTemplateList({ pageNumber: 1, pageSize: 999 }).then(function(resp) {
      if (resp.data.code === 200) {
        that.setState({ templateList: resp.data.data.data || [] })
      }
    })
  }

  tableDataSync(pageNumber) {
    var that = this
    var para = {}
    para.pageNumber = pageNumber || 1
    para.pageSize = 20
    that.setState({ tableLoad: true })
    Object.assign(para, that.state.searchKey)
    if (that.state.templateId) {
      para.template_id = parseInt(that.state.templateId)
    }
    apis.reportRecordList(para).then(function(resp) {
      that.setState({ tableLoad: false })
      that.setState({
        tableData: resp.data.data.data || [],
        paging: { total: resp.data.data.total, pageNumber: pageNumber || 1, pageSize: 20 }
      })
    })
  }

  makeSearch(params) {
    this.setState({ searchKey: params })
    var that = this
    setTimeout(function() { that.tableDataSync(1) }, 200)
  }

  handleEdit(row) {
    var that = this
    if (row && row.template && row.template.id) {
      that.setState({ templateId: String(row.template.id) })
    }
    this.setState({ editCurr: row || {}, editShow: true })
  }

  handleSubmit(params) {
    var that = this
    if (params.record) {
      try {
        JSON.parse(params.record)
      } catch (e) {
        UI.message.error('数据 JSON 格式错误，请检查')
        return
      }
    }
    that.setState({ submitting: true })
    if (that.state.editCurr.id) {
      params.id = that.state.editCurr.id
    }
    apis.reportRecordCreate(params).then(function(resp) {
      that.setState({ submitting: false })
      if (resp.data.code === 200) {
        UI.message.success(that.state.editCurr.id ? '更新成功' : '创建成功')
        that.setState({ editShow: false, editCurr: {} })
        that.tableDataSync(that.state.paging.pageNumber)
      } else {
        UI.message.error(resp.data.msg || '操作失败')
      }
    })
  }

  handleGenerate(recordId) {
    var that = this
    LoadingStart()
    apis.reportGenerate({ record_id: recordId }).then(function(resp) {
      LoadingEnded()
      if (resp.data.code === 200) {
        UI.message.success('生成成功')
        that.tableDataSync(that.state.paging.pageNumber)
      } else {
        UI.message.error(resp.data.msg || '生成失败')
      }
    })
  }

  handleDownload(row) {
    if (row.file_url) {
      window.open(row.file_url, '_blank')
    } else {
      var that = this
      LoadingStart()
      apis.reportGenerate({ record_id: row.id }).then(function(resp) {
        LoadingEnded()
        if (resp.data.code === 200) {
          UI.message.success('生成成功，正在打开...')
          window.open(resp.data.data.file_url, '_blank')
          that.tableDataSync(that.state.paging.pageNumber)
        } else {
          UI.message.error(resp.data.msg || '生成失败')
        }
      })
    }
  }

  render() {
    var that = this
    var columns = [
      { title: 'ID', dataIndex: 'id', width: 60 },
      {
        title: '模板名称', key: 'id',
        render: function(value, row) { return row.template ? row.template.name : '-' }
      },
      {
        title: '数据', key: 'id',
        render: function(value, row) {
          try {
            var data = JSON.parse(row.record)
            return JSON.stringify(data).substring(0, 50) + '...'
          } catch (e) {
            return row.record ? row.record.substring(0, 50) : '-'
          }
        }
      },
      {
        title: '文件', key: 'id',
        render: function(value, row) {
          if (row.file_url) {
            return <UI.Tag color="green">已生成</UI.Tag>
          }
          return <UI.Tag>未生成</UI.Tag>
        }
      },
      {
        title: '创建时间', dataIndex: 'created_at',
        render: function(v) { return dayjs(v).format('YYYY-MM-DD HH:mm') }
      },
      {
        title: '操作', key: 'id', fixed: 'right',
        render: function(value, row) {
          return (
            <span>
              <UI.Button type="link" onClick={() => that.handleEdit(row)}>编辑</UI.Button>
              <UI.Button type="link" onClick={() => that.handleGenerate(row.id)}>生成</UI.Button>
              <UI.Button type="link" onClick={() => that.handleDownload(row)}>下载</UI.Button>
            </span>
          )
        }
      }
    ]
    return (
      <div>
        <PageHeader title="数据生成" subTitle="录入业务数据，生成 Excel 报表" />
        <UI.Card>
          <div style={{ marginTop: '22px' }}>
            <UI.Form onFinish={that.makeSearch} layout="inline">
              <UI.Form.Item label="模板" name="template_id">
                <UI.Select style={{ width: 200 }} placeholder="选择模板" allowClear>
                  {that.state.templateList.map(function(t) {
                    return <UI.Select.Option key={t.id} value={t.id}>{t.name}</UI.Select.Option>
                  })}
                </UI.Select>
              </UI.Form.Item>
              <UI.Form.Item>
                <UI.Button type="primary" htmlType="submit">快速搜索</UI.Button>
                <UI.Button style={{ marginLeft: 8 }} onClick={() => that.handleEdit(null)}>新增数据</UI.Button>
              </UI.Form.Item>
            </UI.Form>
          </div>
        </UI.Card>
        <div style={{ marginTop: '22px' }}>
          <UI.Table
            rowKey="id"
            dataSource={that.state.tableData}
            columns={columns}
            loading={that.state.tableLoad}
            pagination={{
              total: that.state.paging.total,
              defaultPageSize: 20,
              defaultCurrent: that.state.paging.pageNumber,
              onChange: function(page) { that.tableDataSync(page) }
            }}
          />
        </div>
        <UI.Modal
          open={that.state.editShow}
          title={that.state.editCurr.id ? '编辑数据' : '新增数据'}
          onCancel={() => that.setState({ editShow: false, editCurr: {} })}
          footer={null} destroyOnClose
        >
          <UI.Form onFinish={that.handleSubmit} labelCol={{ span: 24 }} labelAlign="left"
            initialValues={that.state.editCurr}>
            <UI.Form.Item label="模板" name="template_id"
              rules={[{ required: true, message: '请选择模板' }]}>
              <UI.Select placeholder="选择模板" disabled={that.state.editCurr.id}>
                {that.state.templateList.map(function(t) {
                  return <UI.Select.Option key={t.id} value={t.id}>{t.name}</UI.Select.Option>
                })}
              </UI.Select>
            </UI.Form.Item>
            <UI.Form.Item label="数据 JSON" name="record"
              rules={[{ required: true, message: '请输入业务数据 JSON' }]}
              help='{"name":"物料A","qty":100,"price":99.50} 或 [{"name":"A"},{"name":"B"}]'>
              <UI.Input.TextArea rows={8} placeholder='{"name":"物料A","qty":100,"price":99.50}' />
            </UI.Form.Item>
            <UI.Form.Item>
              <UI.Button htmlType="submit" loading={that.state.submitting} type="primary" block>立即提交</UI.Button>
            </UI.Form.Item>
          </UI.Form>
        </UI.Modal>
      </div>
    )
  }
}
```

---

### Task 4: 路由注册

**Files:**
- Modify: `src/routes/router.js`

这一步已在 Task 2 Step 2 中完成，此处确认路由注册完整性。

- [ ] **Step 1: 确认路由注册**

在 `src/routes/router.js` 中：
1. 顶部添加 import：`import TemplateList from '../pages/Services/Report/TemplateList'` 和 `import RecordList from '../pages/Services/Report/RecordList'`
2. 在 `routers` 数组末尾（`]` 前）添加 `/report` 路由块（含 `/report/template/list` 和 `/report/record/list` 两条子路由）