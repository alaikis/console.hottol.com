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

export default class PortsForwarding extends Component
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
        apis.inpTunnelList(para).then(function (resp) {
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
                dataIndex: "remark"
            },
            {
                title: "客户端",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <div style={{color: "indigo"}}>{row.client.remark}({row.client.endpoint.code})</div>
                    )
                }
            },
            {
                title: "转发协议",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <ui.Button type={"dashed"} shape={"round"}>{row.port}</ui.Button>
                    )
                }
            },
            {
                title: "本地资源",
                key: "id",
                render: function (value, row, index) {
                    return row.target
                }
            },
            {
                title: "对外端口",
                key: "id",
                render: function (value, row, index) {
                    return row.port
                }
            },
            {
                title: "访问地址",
                key: "id",
                render: function (value, row, index) {
                    return `${row.client.endpoint.code}.inp.alai.pub:${row.port}`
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
                <ui.PageHeader title="端口转发服务" subTitle="端口转发服务" extra={[
                    <ui.Button key="1" type="primary" shape="round" onClick={() => {
                        that.setState({
                            editCurr: {},
                            editShow: true,
                            submitting: false
                        })
                    }}>新增端口转化</ui.Button>
                ]}/>

                <ui.Card>
                    <div style={{marginTop: '22px'}}>
                        <ui.Form onFinish={that.MakeSearch} layout={"inline"}>
                            <ui.Form.Item label={"转发备注"} name={"remark__contains"}>
                                <ui.Input placeholder={"转发备注"}/>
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
                        apis.inpTunnelAdmin(params).then(resp => {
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
                        <ui.Form.Item label={"转发备注"} name={"remark"}
                                      rules={[{required: true, message: '转发备注'}]}>
                            <ui.Input placeholder={"转发备注"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"隧道类型"} name={"type"}
                                      rules={[{required: true, message: '隧道类型'}]}>
                            <ui.Radio.Group>
                                <ui.Radio value={"tcp"}>tcp</ui.Radio>
                                <ui.Radio value={"udp"}>udp</ui.Radio>
                                <ui.Radio value={"httpProx"}>httpProx</ui.Radio>
                                <ui.Radio value={"socks5"}>socks5</ui.Radio>
                                <ui.Radio value={"secret"}>secret</ui.Radio>
                                <ui.Radio value={"p2p"}>p2p</ui.Radio>
                            </ui.Radio.Group>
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
                        <ui.Form.Item label={"规则可用"} name={"state"}
                                      rules={[{required: true, message: '规则可用'}]}>
                            <ui.Radio.Group>
                                <ui.Radio value={true}>可用</ui.Radio>
                                <ui.Radio value={false}>禁用</ui.Radio>
                            </ui.Radio.Group>
                        </ui.Form.Item>
                        <ui.Form.Item label={"本地端口"} name={"target"} help={"例如:127.0.0.1:8080"}
                                      rules={[{required: true, message: '本地端口'}]}>
                            <ui.Input placeholder={"本地端口"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"出口端口"} name={"port"} help={"例如:8080"}
                                      rules={[{required: true, message: '出口端口'}]}>
                            <ui.InputNumber style={{width:"100%"}} min={1000} max={99999} placeholder={"出口端口"}/>
                        </ui.Form.Item>
                        <ui.Form.Item>
                            <ui.Button htmlType={"submit"} loading={that.state.submitting} type={"primary"}
                                       block>提交工作流节点信息
                            </ui.Button>
                        </ui.Form.Item>
                    </ui.Form>
                </ui.Modal>
            </div>
        )
    }
}