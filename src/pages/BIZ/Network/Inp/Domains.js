/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/11/14
 */
import React, {Component} from "react";
import * as ui from "antd";
import apis from "../../../../utils/apis";
import {BellOutlined} from "@ant-design/icons";


const {TextArea} = ui.Input
const {Option} = ui.Select

export default class Domains extends Component
{
    constructor()
    {
        super();
        this.state = {
            tableData: [],
            paging: {total: 0, pageNumber: 1, pageSize: 20},
            tableLoad: false,
            searchKey: {},
            editShow: false,
            editCurr: {},
            submitting: false,
            clients: []
        }
    }
    componentDidMount()
    {
        this.clientSync()
        this.tableDataSync(1)
    }

    /**
     * 终端加载
     */
    clientSync () {
        var that = this
        let para = {}
        para.pageNumber = 1
        para.pageSize = 2000
        apis.inpClientList(para).then(function (resp) {
            that.setState({
                clients: resp.data.data.data,
            })
        })
    }

    /**
     * 发起搜索
     * @param params
     * @constructor
     */
    makeSearch = (params) => {
        this.setState({
            searchKey: params
        })
        var that = this
        setTimeout(function () {
            that.tableDataSync()
        }, 200)
    }
    /**
     * 签名列表
     * @param pageNumber
     Object.assign(para, that.state.keywords)
     * @param pageSize
     * @constructor
     */
    tableDataSync = (pageNumber = 1) => {
        let that = this;
        let para = {};
        para.pageNumber = pageNumber;
        para.pageSize = 20;
        that.setState({
            tableLoad: true
        })
        Object.assign(para, that.state.searchKey)
        apis.inpDomainList(para).then(function (resp) {
            that.setState({
                tableLoad: false
            })
            var curr = {
                total: resp.data.data.total,
                pageNumber: pageNumber
            }
            that.setState({
                tableData: resp.data.data.data,
                paging: curr
            })
        })
    }


    render()
    {
        var that = this

        const columns = [
            {
                title: "ID",
                dataIndex: "id"
            },
            {
                title: "备注",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <div style={{fontSize: "14px", color: "darkcyan"}}>{row.remark}</div>
                    )
                }
            },
            {
                title: "节点",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <div>{row.client.endpoint.code}</div>
                    )
                }
            },
            {
                title: "客户端",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <div>{row.client.remark}</div>
                    )
                }
            },
            {
                title: "域名",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <ui.Button shape={"round"} type={"dashed"}>{row.host}</ui.Button>
                    )
                }
            },
            {
                title: "CNAME",
                key: "id",
                render: function (value, row, index) {
                    return `${row.client.endpoint.code}.inp.alai.pub`
                }
            },
            {
                title: "可用",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <ui.Button shape={"round"} type={"circle"}>{row.state ? '是' : '否'}</ui.Button>
                    )
                }
            },
            {
                title: "管理",
                key: "id",
                fixed: "right",
                render: function (value, row, index) {
                    return (
                        <span>
                             <ui.Button onClick={() => {
                                 var data = JSON.parse(JSON.stringify(row))
                                 data.client = data.client.id
                                 that.setState({
                                     editCurr: data,
                                     editShow: true
                                 })
                             }} type={"link"}>编辑</ui.Button>
                        </span>
                    )
                }
            }
        ]

        return (
            <div>
                <ui.PageHeader title="穿透域名管理" subTitle="穿透域名管理" extra={[
                    <ui.Button key="1" type="primary" shape="round" onClick={() => {
                        that.setState({
                            editCurr: {},
                            editShow: true,
                            submitting: false
                        })
                    }}>绑定域名</ui.Button>
                ]}/>
                <div style={{color: "darkcyan", fontSize: "10px", marginBottom: "16px"}}>
                    <BellOutlined/> 免费用户可绑定五个域名
                </div>
                <ui.Card>
                    <div style={{marginTop: '22px'}}>
                        <ui.Form onFinish={that.MakeSearch} layout={"inline"}>
                            <ui.Form.Item label={"备注说明"} name={"remark__contains"}>
                                <ui.Input placeholder={"备注说明"}/>
                            </ui.Form.Item>
                            <ui.Form.Item label={"域名"} name={"host"}>
                                <ui.Input placeholder={"域名"}/>
                            </ui.Form.Item>
                            <ui.Form.Item>
                                <ui.Button type={"primary"} htmlType={"submit"}>快速搜索</ui.Button>
                            </ui.Form.Item>
                        </ui.Form>
                    </div>
                </ui.Card>

                <div style={{marginTop: '22px'}}>
                    <ui.Table
                        rowKey="id"
                        dataSource={this.state.tableData}
                        columns={columns}
                        loading={this.state.tableLoad}
                        pagination={{
                            total: this.state.paging.total,
                            defaultPageSize: 20,
                            defaultCurrent: this.state.paging.pageNumber,
                            onChange: this.tableDataSync
                        }}/>
                </div>

                <ui.Modal visible={that.state.editShow} title={'定时任务执行客户端名称'} onCancel={() => {
                    that.setState({
                        editCurr: {},
                        editShow: false,
                        submitting: false
                    })
                }} footer={null} destroyOnClose>
                    <ui.Form onFinish={(params => {
                        that.setState({
                            submitting: true
                        })
                        if (that.state.editCurr.id) {
                            params.id = that.state.editCurr.id
                        }
                        apis.inpDomainAdmin(params).then(resp => {
                            that.setState({
                                submitting: false
                            })
                            if (resp.data.code === 200 && resp.data.data.code === 200) {
                                ui.message.success("提交信息成功")
                                that.tableDataSync(that.state.editCurr.id ? that.state.paging.pageNumber : 1)
                                that.setState({
                                    submitting: false,
                                    editShow: false,
                                    editCurr: {}
                                })
                            } else {
                                ui.message.error(resp.data.data.msg ? resp.data.data.msg : resp.data.msg)
                            }
                        })
                    })} labelCol={{span: 24}} labelAlign={"left"} initialValues={that.state.editCurr}>
                        <ui.Form.Item label={"域名备注"} name={"remark"}
                                      rules={[{required: true, message: '域名备注'}]}>
                            <ui.Input placeholder={"域名备注"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"绑定客户端"} name={"client"} rules={[{required: true, message: '绑定客户端'}]}>
                            <ui.Select placeholder={"绑定客户端"} style={{width: "100%"}}>
                                {that.state.clients.map(item => {
                                    return (
                                        <Option value={item.id} key={item.id}>{item.remark}</Option>
                                    )
                                })}
                            </ui.Select>
                        </ui.Form.Item>
                        <ui.Form.Item label={"解析状态"} name={"state"}
                                      rules={[{required: true, message: '解析状态'}]}>
                            <ui.Radio.Group>
                                <ui.Radio value={true}>可用</ui.Radio>
                                <ui.Radio value={false}>禁用</ui.Radio>
                            </ui.Radio.Group>
                        </ui.Form.Item>
                        <ui.Form.Item label={"绑定域名"} name={"host"}
                                      rules={[{required: true, message: '绑定域名'}]}>
                            <ui.Input placeholder={"绑定域名"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"可用协议"} name={"scheme"}
                                      rules={[{required: true, message: '可用协议'}]}>
                            <ui.Radio.Group>
                                <ui.Radio value={"all"}>所有http / https</ui.Radio>
                                <ui.Radio value={"http"}>http</ui.Radio>
                                <ui.Radio value={"https"}>https</ui.Radio>
                            </ui.Radio.Group>
                        </ui.Form.Item>
                        <ui.Form.Item label={"反向代理目录"} name={"location"}
                                      rules={[{required: false, message: '反向代理目录'}]} help={"url路由 空则为不限制"}>
                            <ui.Input placeholder={"反向代理目录"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"内网访问地址"} name={"target"}
                                      rules={[{required: false, message: '内网访问地址'}]} help={"例如:192.168.1.11:8080,不包含协议"}>
                            <ui.Input placeholder={"内网访问地址"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"请求头"} name={"header"}
                                      rules={[{required: false, message: '请求头'}]} help={"一行一个"}>
                            <TextArea rows={5} placeholder={"请求头"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"请求主机"} name={"hostchange"}
                                      rules={[{required: false, message: '请求主机'}]} help={"用于修改真实请求主机"}>
                            <ui.Input placeholder={"请求主机"}/>
                        </ui.Form.Item>
                        <ui.Form.Item>
                            <ui.Button htmlType={"submit"} loading={that.state.submitting} type={"primary"}
                                       block>立即提交
                            </ui.Button>
                        </ui.Form.Item>
                    </ui.Form>
                </ui.Modal>
            </div>
        )
    }
}