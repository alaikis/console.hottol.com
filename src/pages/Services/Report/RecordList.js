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
    apis.reportTemplateList({ pageNumber: 1, pageSize: 100 }).then(function(resp) {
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
    delete params.variables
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
      const newWindow = window.open(row.file_url, '_blank');
      if (newWindow) {
        newWindow.opener = null;
        newWindow.blur();
      }
    } else {
      var that = this
      LoadingStart()
      apis.reportGenerate({ record_id: row.id }).then(function(resp) {
        LoadingEnded()
        if (resp.data.code === 200) {
          UI.message.success('生成成功，正在打开...')
          const newWindow = window.open(resp.data.data.file_url, '_blank');
          if (newWindow) {
            newWindow.opener = null;
            newWindow.blur();
          }
          that.tableDataSync(that.state.paging.pageNumber)
        } else {
          UI.message.error(resp.data.msg || '生成失败')
        }
      })
    }
  }

  handlePreview() {
    var that = this
    if (!this.formRef) return
    var values = this.formRef.getFieldsValue()
    if (!values.template_id) {
      UI.message.warning('请先选择模板')
      return
    }
    if (!values.record) {
      UI.message.warning('请输入业务数据')
      return
    }
    try {
      JSON.parse(values.record)
    } catch (e) {
      UI.message.error('数据 JSON 格式错误，请检查')
      return
    }
    var variables = {}
    if (values.variables) {
      try {
        variables = JSON.parse(values.variables)
      } catch (e) {
        UI.message.error('变量 JSON 格式错误，请检查')
        return
      }
    }
    var params = {
      template_id: parseInt(values.template_id),
      record: values.record,
      variables: variables
    }
    LoadingStart()
    apis.reportPreview(params).then(function(resp) {
      LoadingEnded()
      var blob = resp.data
      var url = URL.createObjectURL(blob)
      var newWindow = window.open(url, '_blank')
      if (newWindow) {
        newWindow.opener = null
        newWindow.blur()
      }
    }).catch(function() {
      LoadingEnded()
      UI.message.error('预览失败')
    })
  }

  handlePreviewExisting(recordId) {
    var that = this
    LoadingStart()
    apis.reportPreview({ record_id: recordId }).then(function(resp) {
      LoadingEnded()
      var blob = resp.data
      var url = URL.createObjectURL(blob)
      var newWindow = window.open(url, '_blank')
      if (newWindow) {
        newWindow.opener = null
        newWindow.blur()
      }
    }).catch(function() {
      LoadingEnded()
      UI.message.error('预览失败')
    })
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
        title: '状态', key: 'id',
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
        title: '操作', key: 'id', fixed: 'right', width: 280,
        render: function(value, row) {
          return (
            <span>
              <UI.Button type="link" onClick={() => that.handleEdit(row)}>编辑</UI.Button>
              <UI.Button type="link" onClick={() => that.handlePreviewExisting(row.id)}>预览</UI.Button>
              <UI.Button type="link" onClick={() => that.handleGenerate(row.id)}>生成</UI.Button>
              <UI.Button type="link" onClick={() => that.handleDownload(row)}>下载</UI.Button>
            </span>
          )
        }
      }
    ]
    return (
      <div>
        <PageHeader title="数据生成" subTitle="录入业务数据，根据模板生成 Excel 报表" />
        <UI.Card>
          <div style={{ marginTop: '22px' }}>
            <UI.Form onFinish={that.makeSearch} layout="inline">
              <UI.Form.Item label="模板" name="template_id">
                <UI.Select style={{ width: 200 }} placeholder="请选择模板" allowClear options={that.state.templateList.map((t) => ({key: t.id, value: t.id, label: t.name}))} />
              </UI.Form.Item>
              <UI.Form.Item>
                <UI.Button type="primary" htmlType="submit">查询</UI.Button>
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
          footer={null} destroyOnHidden
        >
          <UI.Form ref={form => this.formRef = form} onFinish={that.handleSubmit} labelCol={{ span: 24 }} labelAlign="left"
            initialValues={that.state.editCurr}>
            <UI.Form.Item label="模板" name="template_id"
              rules={[{ required: true, message: '请选择模板' }]}>
              <UI.Select placeholder="请选择模板" disabled={that.state.editCurr.id} options={that.state.templateList.map((t) => ({key: t.id, value: t.id, label: t.name}))} />
            </UI.Form.Item>
            <UI.Form.Item label="数据 JSON" name="record"
              rules={[{ required: true, message: '请输入业务数据 JSON' }]}
              help='{"name":"商品A","qty":100,"price":99.50} 或 [{"name":"A"},{"name":"B"}]'>
              <UI.Input.TextArea rows={8} placeholder='{"name":"商品A","qty":100,"price":99.50}' />
            </UI.Form.Item>
            <UI.Form.Item label="模板变量" name="variables"
              help='{"user":"管理员","date":"2026-09-07"} 用于头尾和单元格的动态替换'>
              <UI.Input.TextArea rows={3} placeholder='{"user":"管理员","date":"2026-09-07"}' />
            </UI.Form.Item>
            <UI.Form.Item>
              <UI.Button style={{ marginBottom: 8 }} onClick={() => that.handlePreview()}>预览 Excel</UI.Button>
              <UI.Button htmlType="submit" loading={that.state.submitting} type="primary" block>提交保存</UI.Button>
            </UI.Form.Item>
          </UI.Form>
        </UI.Modal>
      </div>
    )
  }
}