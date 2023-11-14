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

export default class Client extends Component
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
            settings: []
        }
    }
    componentDidMount()
    {
        this.settingSync()
        this.tableDataSync(1)
    }

    /**
     * 加载执行分组
     */
    /**
     * 计划任务协议
     */
    settingSync () {
        var that = this
        var filter = {}
        filter.service = 'INP'
        filter.pageNumber = 1
        filter.pageSize = 2000
        apis.systemSettings(filter).then(res => {
            that.setState({
                settings: res.data.data.data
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
        apis.inpClientList(para).then(function (resp) {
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
                title: "网络节点",
                key: "id",
                render: function (value, row, index) {
                    return row.endpoint.code
                }
            },
            {
                title: "客户端名称",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <div>{row.remark}</div>
                    )
                }
            },
            {
                title: "运行程序",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <div>
                            <p>linux（在 windows下将npc替换为npc.exe）</p>
                            <pre style={{padding:"8px",background:"#f2f2f2"}}>
                                ./npc install -server={row.endpoint.code}.inp.alai.pub:8024 -vkey={row.vkey} -type=tcp
                            </pre>
                            <p><b>启动：</b>npc start</p>
                            <p><b>停止：</b>npc stop</p>
                        </div>
                    )
                }
            },
            {
                title: "是否压缩",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <ui.Button shape={"round"} type={"circle"}>{row.compress ? '是' : '否'}</ui.Button>
                    )
                }
            },
            {
                title: "数据加密",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <ui.Button shape={"round"} type={"circle"}>{row.crypt ? '是' : '否'}</ui.Button>
                    )
                }
            },
            {
                title: "可用",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <ui.Button shape={"round"} type={"circle"} style={{background: row.state ? "darkseagreen" : "darkred", color: "#fff"}}>{row.state ? '是' : '否'}</ui.Button>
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
                                 data.endpoint = data.endpoint.id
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
                <ui.PageHeader title="网络终端管理" subTitle="申请网络终端并绑定服务" extra={[
                    <ui.Button key="1" type="primary" shape="round" onClick={() => {
                        that.setState({
                            editCurr: {},
                            editShow: true,
                            submitting: false
                        })
                    }}>注册客户端</ui.Button>
                ]}/>
                <div style={{color: "darkcyan", fontSize: "10px", marginBottom: "16px"}}>
                    <BellOutlined/> 免费用户可注册两个执行终端，每天总运行CU为500
                </div>
                <ui.Card>
                    <div style={{marginTop: '22px'}}>
                        <ui.Form onFinish={that.MakeSearch} layout={"inline"}>
                            <ui.Form.Item label={"执行客户端名称"} name={"name__contains"}>
                                <ui.Input placeholder={"执行客户端名称"}/>
                            </ui.Form.Item>
                            <ui.Form.Item>
                                <ui.Button type={"primary"} htmlType={"submit"}>快递搜索</ui.Button>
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

                <ui.Modal visible={that.state.editShow} title={'客户端管理'} onCancel={() => {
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
                        apis.inpClientAdmin(params).then(resp => {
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
                        <ui.Form.Item label={"客户端名称"} name={"remark"}
                                      rules={[{required: true, message: '客户端名称'}]}>
                            <ui.Input placeholder={"客户端名称"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"客户端状态"} name={"state"} rules={[{required:true,message:'执行组状态'}]}>
                            <ui.Radio.Group>
                                <ui.Radio value={true}>可用</ui.Radio>
                                <ui.Radio value={false}>禁用</ui.Radio>
                            </ui.Radio.Group>
                        </ui.Form.Item>
                        <ui.Form.Item label={"执行组"} name={"endpoint"} rules={[{required: true, message: '执行组'}]}>
                            <ui.Select placeholder={"先选择你要配置的执行组"} style={{width: "100%"}}>
                                {that.state.settings.map(item => {
                                    return (
                                        <Option value={item.id} key={item.id}>{item.name}</Option>
                                    )
                                })}
                            </ui.Select>
                        </ui.Form.Item>
                        <ui.Form.Item label={"认证用户名"} name={"u"}
                                      rules={[{required: false, message: '认证用户名'}]} help={"留空则表示不受限制,仅限Socks5、Web、HTTP转发代理"}>
                            <ui.Input placeholder={"认证用户名"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"认证密码"} name={"p"}
                                      rules={[{required: false, message: '认证密码'}]}  help={"留空则表示不受限制,仅限Socks5、Web、HTTP转发代理"}>
                            <ui.Input placeholder={"认证密码"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"客户端验证密钥"} name={"vkey"}
                                      rules={[{required: false, message: '客户端验证密钥'}]}>
                            <ui.Input placeholder={"客户端验证密钥"}/>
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