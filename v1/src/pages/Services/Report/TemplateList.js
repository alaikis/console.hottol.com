/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2026/08/11
 */
import React, { Component } from 'react'
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import { RobotOutlined } from '@ant-design/icons'
import apis from '../../../utils/apis'
import dayjs from 'dayjs'
import { LoadingEnded, LoadingStart } from '../../../utils/loading'
import TemplateDesigner from './TemplateDesigner'
export default class TemplateList extends Component {
  constructor() {
    super()
    this.state = {
      tableData: [],
      paging: { total: 0, pageNumber: 1, pageSize: 20 },
      tableLoad: false,
      editShow: false,
      editCurr: {},
      submitting: false,
      aiLoading: false,
      aiDescription: '',
      aiFile: null,
      testGenerateShow: false,
      testGenerateCurr: {},
      testGenerateMockData: null,
      testGenerateStep: 1,
      designerShow: false,
      designerTemplate: null,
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

  handleOpenDesigner(template) {
    this.setState({ designerShow: true, designerTemplate: template || null })
  }

  handleCloseDesigner() {
    this.setState({ designerShow: false, designerTemplate: null })
  }

  handleDesignerSave(template) {
    this.setState({ designerShow: false, designerTemplate: null })
    this.tableDataSync(this.state.paging.pageNumber)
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

  handleTestGenerate(row) {
    this.setState({ testGenerateCurr: row || {}, testGenerateMockData: null, testGenerateStep: 1, testGenerateShow: true })
  }

  handleTestGenerateMock(values) {
    var that = this
    var row = that.state.testGenerateCurr
    var params = {
      template_id: row.id,
      row_count: parseInt(values.row_count) || 5,
    }
    if (values.variables) {
      try {
        JSON.parse(values.variables)
      } catch (e) {
        UI.message.error('变量 JSON 格式错误，请检查')
        return
      }
      params.variables = values.variables
    }
    LoadingStart()
    apis.reportTemplateMockData(params).then(function(resp) {
      LoadingEnded()
      if (resp.data.code === 200 && resp.data.data) {
        var mockData = resp.data.data
        var dataArray = mockData.data || []
        var displayJSON = JSON.stringify(dataArray, null, 2)
        that.setState({
          testGenerateStep: 2,
          testGenerateMockData: {
            record: displayJSON,
            variables: values.variables || '',
            rowCount: dataArray.length,
          },
        })
      } else {
        UI.message.error(resp.data.msg || '生成 mock 数据失败')
      }
    }).catch(function() {
      LoadingEnded()
      UI.message.error('生成 mock 数据失败')
    })
  }

  handleTestGenerateDownload() {
    var that = this
    var mock = that.state.testGenerateMockData
    if (!mock) return
    var params = {
      template_id: that.state.testGenerateCurr.id,
      record: mock.record,
    }
    if (mock.variables) {
      try {
        params.variables = JSON.parse(mock.variables)
      } catch (e) {
        UI.message.error('变量 JSON 格式错误，请检查')
        return
      }
    }
    LoadingStart()
    apis.reportTemplateTestGenerate(params).then(function(resp) {
      LoadingEnded()
      if (resp.data.code === 200 && resp.data.data && resp.data.data.file_url) {
        UI.message.success('生成成功，正在打开文件...')
        const newWindow = window.open(resp.data.data.file_url, '_blank')
        if (newWindow) {
          newWindow.opener = null
          newWindow.blur()
        }
        that.setState({ testGenerateShow: false, testGenerateCurr: {}, testGenerateMockData: null, testGenerateStep: 1 })
      } else {
        UI.message.error(resp.data.msg || '测试生成失败')
      }
    }).catch(function() {
      LoadingEnded()
      UI.message.error('测试生成失败')
    })
  }

  handleAIGenerate = () => {
    var that = this
    var hasFile = that.state.aiFile != null
    var description = (that.state.aiDescription || '').trim()

    if (!hasFile && !description) {
      UI.message.warning('请上传示例文件或描述您想要的报表类型')
      return
    }

    if (hasFile) {
      var formData = new FormData()
      formData.append('file', that.state.aiFile)
      if (description) {
        formData.append('description', description)
      }
      that.setState({ aiLoading: true })
      apis.reportTemplateAIGenerate(formData)
        .then(function(resp) {
          if (resp.data.code === 200 && resp.data.data && resp.data.data.task_id) {
            that.listenAIStream(resp.data.data.task_id)
          } else {
            that.setState({ aiLoading: false })
            UI.message.error(resp.data.msg || 'AI 生成失败')
          }
        })
        .catch(function() {
          that.setState({ aiLoading: false })
          UI.message.error('请求失败，请稍后重试')
        })
    } else {
      that.setState({ aiLoading: true })
      apis.reportTemplateAIGenerate({ description: description })
        .then(function(resp) {
          that.setState({ aiLoading: false })
          if (resp.data.code === 200 && resp.data.data) {
            var data = resp.data.data
            that.setState({
              editCurr: Object.assign({}, that.state.editCurr, {
                name: data.name || that.state.editCurr.name || '',
                code: data.code || that.state.editCurr.code || '',
                header_json: data.header_json || '',
                body_json: data.body_json || '',
                footer_json: data.footer_json || '',
              })
            })
            UI.message.success('AI 模板已生成，请检查并调整后提交')
          } else {
            UI.message.error(resp.data.msg || 'AI 生成失败')
          }
        })
        .catch(function() {
          that.setState({ aiLoading: false })
          UI.message.error('请求失败，请稍后重试')
        })
    }
  }

  listenAIStream(taskID) {
    var that = this
    var token = localStorage.getItem('appToken')
    if (!token) {
      UI.message.error('未登录或登录已过期')
      that.setState({ aiLoading: false })
      return
    }

    var url = '/report/template/ai/stream?task_id=' + taskID
    var token = localStorage.getItem('appToken')
    if (!token) {
      UI.message.error('未登录或登录已过期')
      that.setState({ aiLoading: false })
      return
    }

    fetch(url, {
      headers: {
        'Authorization': 'AppToken ' + token
      }
    }).then(function(response) {
      if (!response.ok) {
        return response.text().then(function(text) {
          throw new Error(text || 'HTTP ' + response.status)
        })
      }
      var reader = response.body.getReader()
      that._aiReader = reader
      var decoder = new TextDecoder()
      var buffer = ''

      function read() {
        return reader.read().then(function(result) {
          if (result.done) {
            that.setState({ aiLoading: false })
            return
          }
          buffer += decoder.decode(result.value, { stream: true })
          var lines = buffer.split('\n\n')
          buffer = lines.pop()
          for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim()
            if (line.indexOf('data: ') === 0) {
              try {
                var data = JSON.parse(line.slice(6).trim())
                if (data.status === 'done') {
                  that.setState({ aiLoading: false, aiFile: null, aiDescription: '' })
                  if (data.result) {
                    that.setState({
                      editCurr: Object.assign({}, that.state.editCurr, {
                        name: data.result.name || that.state.editCurr.name || '',
                        code: data.result.code || that.state.editCurr.code || '',
                        header_json: data.result.header_json || '',
                        body_json: data.result.body_json || '',
                        footer_json: data.result.footer_json || '',
                      })
                    })
                    UI.message.success('AI 模板已生成，请检查并调整后提交')
                  }
                } else if (data.status === 'error') {
                  that.setState({ aiLoading: false })
                  UI.message.error(data.error || 'AI 生成失败')
                }
              } catch (err) {
                console.error('parse SSE data error:', err)
              }
            }
          }
          return read()
        })
      }
      return read()
    }).catch(function() {
      that.setState({ aiLoading: false })
      UI.message.error('AI 生成流中断，请重试')
    })
  }

  componentWillUnmount() {
    if (this._aiReader) {
      this._aiReader.cancel()
    }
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
        title: '操作', key: 'id', fixed: 'right', width: 420,
        render: function(value, row) {
          var canDelete = !row.record_count || row.record_count === 0
          var deleteBtn = (
            <UI.Tooltip title={canDelete ? null : '模板已被 ' + row.record_count + ' 条数据引用，无法删除'}>
              <span>
                <UI.Button type="link" danger disabled={!canDelete} onClick={() => that.handleDelete(row.id)}>删除</UI.Button>
              </span>
            </UI.Tooltip>
          )
          return (
            <span>
              <UI.Button type="link" onClick={() => that.handleEdit(row)}>编辑</UI.Button>
              <UI.Button type="link" onClick={() => that.handleOpenDesigner(row)}>可视化设计</UI.Button>
              {deleteBtn}
              <UI.Button type="link" onClick={() => {
                window.location.href = '/report/record/list?template_id=' + row.id
              }}>数据生成</UI.Button>
              <UI.Button type="link" onClick={() => that.handleTestGenerate(row.id)}>测试生成</UI.Button>
            </span>
          )
        }
      }
    ]
    return (
      <div>
        <PageHeader title="模板设计" subTitle="创建和管理报表模板，定义 Header/Body/Footer 结构" />
        <UI.Card>
          <div style={{ marginTop: '22px' }}>
            <UI.Form onFinish={that.makeSearch} layout="inline">
              <UI.Form.Item label="名称" name="name__contains">
                <UI.Input placeholder="模板名称" />
              </UI.Form.Item>
              <UI.Form.Item>
                <UI.Button type="primary" htmlType="submit">查询</UI.Button>
                <UI.Button style={{ marginLeft: 8 }} onClick={() => that.handleEdit(null)}>新建模板</UI.Button>
                <UI.Button style={{ marginLeft: 8 }} onClick={() => that.handleOpenDesigner(null)}>可视化设计</UI.Button>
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
          footer={null} destroyOnHidden
        >
          <div style={{ marginBottom: 16, padding: 16, background: '#f6f8ff', borderRadius: 8, border: '1px dashed #667eea' }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#1a1a1a', marginBottom: 8 }}>
              AI 智能生成
            </div>
            <UI.Upload
              accept=".xlsx,.xls,.csv"
              beforeUpload={(file) => {
                that.setState({ aiFile: file })
                return false
              }}
              showUploadList={false}
            >
              <UI.Button icon={<RobotOutlined />} style={{ marginBottom: 8 }}>
                {that.state.aiFile ? '已选择：' + that.state.aiFile.name : '上传示例文件'}
              </UI.Button>
            </UI.Upload>
            {that.state.aiFile && (
              <div style={{ marginBottom: 8, fontSize: 12, color: '#888' }}>
                已选择：{that.state.aiFile.name}
                <UI.Button type="link" size="small" onClick={() => that.setState({ aiFile: null })}>
                  清除
                </UI.Button>
              </div>
            )}
            <UI.Input.TextArea
              rows={2}
              placeholder="或描述您想要的报表类型（可选），例如：销售报表、订单报表..."
              value={that.state.aiDescription}
              onChange={(e) => that.setState({ aiDescription: e.target.value })}
            />
            <UI.Button
              style={{ marginTop: 8 }}
              type="primary"
              ghost
              icon={<RobotOutlined />}
              loading={that.state.aiLoading}
              onClick={that.handleAIGenerate}
            >
              AI 生成模板结构
            </UI.Button>
          </div>
          <UI.Form onFinish={that.handleSubmit} labelCol={{ span: 24 }} labelAlign="left"
            initialValues={that.state.editCurr}>
            <UI.Form.Item label="名称" name="name"
              rules={[{ required: true, message: '请输入模板名称' }]}>
              <UI.Input placeholder="模板名称" />
            </UI.Form.Item>
            <UI.Form.Item label="编码" name="code"
              rules={[{ required: true, message: '请输入唯一编码' }]}>
              <UI.Input placeholder="如 invoice_report" />
            </UI.Form.Item>
            <UI.Form.Item label="Header JSON" name="header_json"
              help='{"rows":[{"height":36,"cells":[{"value":"标题","style":"title","colspan":3,"background":"1F4E79","color":"FFFFFF","bold":true,"font_size":16,"align":"center"}]}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"rows":[{"cells":[{"value":"标题","style":"title","colspan":3}]}]}' />
            </UI.Form.Item>
            <UI.Form.Item label="Body JSON" name="body_json"
              help='{"columns":[{"key":"name","label":"名称","width":20,"align":"left","header_background":"4472C4","header_color":"FFFFFF","header_bold":true}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"columns":[{"key":"name","label":"名称","width":20,"align":"left"}]}' />
            </UI.Form.Item>
            <UI.Form.Item label="Footer JSON" name="footer_json"
              help='{"rows":[{"cells":[{"value":"制单人：{{user}}","style":"footer-label"}]}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"rows":[{"cells":[{"value":"制单人：{{user}}","style":"footer-label"}]}]}' />
            </UI.Form.Item>
            <UI.Form.Item>
              <UI.Button htmlType="submit" loading={that.state.submitting} type="primary" block>提交保存</UI.Button>
            </UI.Form.Item>
          </UI.Form>
        </UI.Modal>
        <UI.Modal
          open={that.state.testGenerateShow}
          title={"测试生成：" + (that.state.testGenerateCurr.name || '')}
          onCancel={() => that.setState({ testGenerateShow: false, testGenerateCurr: {}, testGenerateMockData: null, testGenerateStep: 1 })}
          footer={null}
        >
          {that.state.testGenerateStep === 1 && (
            <UI.Form onFinish={that.handleTestGenerateMock} labelCol={{ span: 24 }} labelAlign="left"
              initialValues={{ row_count: 5, variables: '' }}>
              <UI.Form.Item label="生成行数" name="row_count" rules={[{ required: true, message: '请输入生成行数' }]}>
                <UI.Input type="number" min={1} max={50} placeholder="1-50，默认 5" />
              </UI.Form.Item>
              <UI.Form.Item label="模板变量（JSON）" name="variables"
                help='{"user":"管理员","date":"2026-09-07"} 用于头尾和单元格的动态替换'>
                <UI.Input.TextArea rows={4} placeholder='{"user":"管理员","date":"2026-09-07"}' />
              </UI.Form.Item>
              <UI.Form.Item>
                <UI.Button type="primary" htmlType="submit" block>生成 Mock 数据</UI.Button>
              </UI.Form.Item>
            </UI.Form>
          )}
          {that.state.testGenerateStep === 2 && that.state.testGenerateMockData && (
            <div>
              <UI.Form layout="vertical" initialValues={{}}>
                <UI.Form.Item label="Mock 数据（JSON，可编辑）">
                  <UI.Input.TextArea
                    rows={8}
                    value={that.state.testGenerateMockData.record}
                    onChange={(e) => that.setState({
                      testGenerateMockData: Object.assign({}, that.state.testGenerateMockData, { record: e.target.value })
                    })}
                  />
                </UI.Form.Item>
                <UI.Form.Item label="模板变量（JSON）">
                  <UI.Input.TextArea
                    rows={3}
                    value={that.state.testGenerateMockData.variables}
                    onChange={(e) => that.setState({
                      testGenerateMockData: Object.assign({}, that.state.testGenerateMockData, { variables: e.target.value })
                    })}
                  />
                </UI.Form.Item>
                <div style={{ marginBottom: 12, color: '#888', fontSize: 12 }}>
                  已生成 {that.state.testGenerateMockData.rowCount} 行数据，可直接修改后下载
                </div>
                <UI.Button style={{ marginRight: 8 }} onClick={() => that.setState({ testGenerateStep: 1 })}>上一步</UI.Button>
                <UI.Button type="primary" onClick={() => that.handleTestGenerateDownload()}>生成并下载 Excel</UI.Button>
              </UI.Form>
            </div>
          )}
        </UI.Modal>
        <TemplateDesigner
          template={that.state.designerTemplate}
          open={that.state.designerShow}
          onClose={() => that.handleCloseDesigner()}
          onSave={(template) => that.handleDesignerSave(template)}
        />
      </div>
    )
  }
}