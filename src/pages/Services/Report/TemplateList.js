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
      title: '纭鍒犻櫎',
      content: '鍒犻櫎鍚庝笉鍙仮澶嶏紝纭畾瑕佸垹闄ゆ妯℃澘鍚楋紵',
      onOk: function() {
        apis.reportTemplateDelete({ id: id }).then(function(resp) {
          if (resp.data.code === 200) {
            UI.message.success('鍒犻櫎鎴愬姛')
            that.tableDataSync(that.state.paging.pageNumber)
          } else {
            UI.message.error(resp.data.msg || '鍒犻櫎澶辫触')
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
          UI.message.error(key + ' JSON 鏍煎紡閿欒锛岃妫€鏌?)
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
        UI.message.success(that.state.editCurr.id ? '鏇存柊鎴愬姛' : '鍒涘缓鎴愬姛')
        that.setState({ editShow: false, editCurr: {} })
        that.tableDataSync(that.state.paging.pageNumber)
      } else {
        UI.message.error(resp.data.msg || '鎿嶄綔澶辫触')
      }
    })
  }

  render() {
    var that = this
    var columns = [
      { title: 'ID', dataIndex: 'id', width: 60 },
      { title: '鍚嶇О', dataIndex: 'name' },
      { title: '缂栫爜', dataIndex: 'code' },
      {
        title: '鍒涘缓鏃堕棿', dataIndex: 'created_at',
        render: function(v) { return dayjs(v).format('YYYY-MM-DD HH:mm') }
      },
      {
        title: '鎿嶄綔', key: 'id', fixed: 'right',
        render: function(value, row) {
          return (
            <span>
              <UI.Button type="link" onClick={() => that.handleEdit(row)}>缂栬緫</UI.Button>
              <UI.Button type="link" danger onClick={() => that.handleDelete(row.id)}>鍒犻櫎</UI.Button>
              <UI.Button type="link" onClick={() => {
                window.location.href = '/report/record/list?template_id=' + row.id
              }}>鏁版嵁褰曞叆</UI.Button>
            </span>
          )
        }
      }
    ]
    return (
      <div>
        <PageHeader title="妯℃澘璁捐" subTitle="璁捐鎶ヨ〃妯℃澘鐨?Header/Body/Footer 閰嶇疆" />
        <UI.Card>
          <div style={{ marginTop: '22px' }}>
            <UI.Form onFinish={that.makeSearch} layout="inline">
              <UI.Form.Item label="鍚嶇О" name="name__contains">
                <UI.Input placeholder="妯℃澘鍚嶇О" />
              </UI.Form.Item>
              <UI.Form.Item>
                <UI.Button type="primary" htmlType="submit">蹇€熸悳绱?/UI.Button>
                <UI.Button style={{ marginLeft: 8 }} onClick={() => that.handleEdit(null)}>鏂板缓妯℃澘</UI.Button>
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
          title={that.state.editCurr.id ? '缂栬緫妯℃澘' : '鏂板缓妯℃澘'}
          onCancel={() => that.setState({ editShow: false, editCurr: {} })}
          footer={null} destroyOnHidden
        >
          <UI.Form onFinish={that.handleSubmit} labelCol={{ span: 24 }} labelAlign="left"
            initialValues={that.state.editCurr}>
            <UI.Form.Item label="鍚嶇О" name="name" rules={[{ required: true, message: '璇疯緭鍏ユā鏉垮悕绉? }]}>
              <UI.Input placeholder="妯℃澘鍚嶇О" />
            </UI.Form.Item>
            <UI.Form.Item label="缂栫爜" name="code" rules={[{ required: true, message: '璇疯緭鍏ユā鏉跨紪鐮? }]}>
              <UI.Input placeholder="鍞竴缂栫爜锛屽 invoice_report" />
            </UI.Form.Item>
            <UI.Form.Item label="Header JSON" name="header_json" help='{"rows":[{"cells":[{"value":"鏍囬","style":"title","colspan":3}]}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"rows":[{"cells":[{"value":"鏍囬","style":"title","colspan":3}]}]}' />
            </UI.Form.Item>
            <UI.Form.Item label="Body JSON" name="body_json" help='{"columns":[{"key":"name","label":"鍚嶇О","width":20,"align":"left"}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"columns":[{"key":"name","label":"鍚嶇О","width":20,"align":"left"}]}' />
            </UI.Form.Item>
            <UI.Form.Item label="Footer JSON" name="footer_json" help='{"rows":[{"cells":[{"value":"鍒跺崟浜猴細{{user}}","style":"footer-label"}]}]}'>
              <UI.Input.TextArea rows={6} placeholder='{"rows":[{"cells":[{"value":"鍒跺崟浜猴細{{user}}","style":"footer-label"}]}]}' />
            </UI.Form.Item>
            <UI.Form.Item>
              <UI.Button htmlType="submit" loading={that.state.submitting} type="primary" block>绔嬪嵆鎻愪氦</UI.Button>
            </UI.Form.Item>
          </UI.Form>
        </UI.Modal>
      </div>
    )
  }
}