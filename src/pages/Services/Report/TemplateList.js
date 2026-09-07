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
        title: '操作', key: 'id', fixed: 'right',
        render: function(value, row) {
          return (
            <span>
              <UI.Button type="link" onClick={() => that.handleEdit(row)}>编辑</UI.Button>
              <UI.Button type="link" danger onClick={() => that.handleDelete(row.id)}>删除</UI.Button>
              <UI.Button type="link" onClick={() => {
                window.location.href = '/report/record/list?template_id=' + row.id
              }}>数据生成</UI.Button>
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
              help='{"rows":[{"cells":[{"value":"标题","style":"title","colspan":3}]}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"rows":[{"cells":[{"value":"标题","style":"title","colspan":3}]}]}' />
            </UI.Form.Item>
            <UI.Form.Item label="Body JSON" name="body_json"
              help='{"columns":[{"key":"name","label":"名称","width":20,"align":"left"}]}'>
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
      </div>
    )
  }
}