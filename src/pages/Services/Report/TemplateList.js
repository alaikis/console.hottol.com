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