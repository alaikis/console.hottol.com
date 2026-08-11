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
        UI.message.error('鏁版嵁 JSON 鏍煎紡閿欒锛岃妫€鏌?)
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
        UI.message.success(that.state.editCurr.id ? '鏇存柊鎴愬姛' : '鍒涘缓鎴愬姛')
        that.setState({ editShow: false, editCurr: {} })
        that.tableDataSync(that.state.paging.pageNumber)
      } else {
        UI.message.error(resp.data.msg || '鎿嶄綔澶辫触')
      }
    })
  }

  handleGenerate(recordId) {
    var that = this
    LoadingStart()
    apis.reportGenerate({ record_id: recordId }).then(function(resp) {
      LoadingEnded()
      if (resp.data.code === 200) {
        UI.message.success('鐢熸垚鎴愬姛')
        that.tableDataSync(that.state.paging.pageNumber)
      } else {
        UI.message.error(resp.data.msg || '鐢熸垚澶辫触')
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
          UI.message.success('鐢熸垚鎴愬姛锛屾鍦ㄦ墦寮€...')
          window.open(resp.data.data.file_url, '_blank')
          that.tableDataSync(that.state.paging.pageNumber)
        } else {
          UI.message.error(resp.data.msg || '鐢熸垚澶辫触')
        }
      })
    }
  }

  render() {
    var that = this
    var columns = [
      { title: 'ID', dataIndex: 'id', width: 60 },
      {
        title: '妯℃澘鍚嶇О', key: 'id',
        render: function(value, row) { return row.template ? row.template.name : '-' }
      },
      {
        title: '鏁版嵁', key: 'id',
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
        title: '鏂囦欢', key: 'id',
        render: function(value, row) {
          if (row.file_url) {
            return <UI.Tag color="green">宸茬敓鎴?/UI.Tag>
          }
          return <UI.Tag>鏈敓鎴?/UI.Tag>
        }
      },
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
              <UI.Button type="link" onClick={() => that.handleGenerate(row.id)}>鐢熸垚</UI.Button>
              <UI.Button type="link" onClick={() => that.handleDownload(row)}>涓嬭浇</UI.Button>
            </span>
          )
        }
      }
    ]
    return (
      <div>
        <PageHeader title="鏁版嵁鐢熸垚" subTitle="褰曞叆涓氬姟鏁版嵁锛岀敓鎴?Excel 鎶ヨ〃" />
        <UI.Card>
          <div style={{ marginTop: '22px' }}>
            <UI.Form onFinish={that.makeSearch} layout="inline">
              <UI.Form.Item label="妯℃澘" name="template_id">
                <UI.Select style={{ width: 200 }} placeholder="閫夋嫨妯℃澘" allowClear options={that.state.templateList.map((t) => ({key: t.id, value: t.id, label: t.name}))} />
              </UI.Form.Item>
              <UI.Form.Item>
                <UI.Button type="primary" htmlType="submit">蹇€熸悳绱?/UI.Button>
                <UI.Button style={{ marginLeft: 8 }} onClick={() => that.handleEdit(null)}>鏂板鏁版嵁</UI.Button>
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
          title={that.state.editCurr.id ? '缂栬緫鏁版嵁' : '鏂板鏁版嵁'}
          onCancel={() => that.setState({ editShow: false, editCurr: {} })}
          footer={null} destroyOnHidden
        >
          <UI.Form onFinish={that.handleSubmit} labelCol={{ span: 24 }} labelAlign="left"
            initialValues={that.state.editCurr}>
            <UI.Form.Item label="妯℃澘" name="template_id"
              rules={[{ required: true, message: '璇烽€夋嫨妯℃澘' }]}>
              <UI.Select placeholder="閫夋嫨妯℃澘" disabled={that.state.editCurr.id} options={that.state.templateList.map((t) => ({key: t.id, value: t.id, label: t.name}))} />
            </UI.Form.Item>
            <UI.Form.Item label="鏁版嵁 JSON" name="record"
              rules={[{ required: true, message: '璇疯緭鍏ヤ笟鍔℃暟鎹?JSON' }]}
              help='{"name":"鐗╂枡A","qty":100,"price":99.50} 鎴?[{"name":"A"},{"name":"B"}]'>
              <UI.Input.TextArea rows={8} placeholder='{"name":"鐗╂枡A","qty":100,"price":99.50}' />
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