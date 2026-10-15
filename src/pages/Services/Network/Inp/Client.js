/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/11/14
 */
import React, {Component} from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import apis from "../../../../utils/apis";
import {BellOutlined} from "@ant-design/icons";


const {TextArea} = UI.Input
const {Option} = UI.Select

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
            settings: [],
            cnameSuffix: ".lrp.1986881.xyz"
        }
    }
    componentDidMount()
    {
        this.settingSync()
        this.cnameSuffixSync()
        this.tableDataSync(1)
    }

    /**
     * 拉取 INP CNAME 后缀（tb_system_config service=INP code=cname_suffix）
     * 未配置时后端返回空串，前端降级到 .lrp.1986881.xyz
     */
    cnameSuffixSync() {
        var that = this
        apis.inpCnameSuffix({}).then(function (resp) {
            var val = resp.data && resp.data.data && resp.data.data.value
            if (val && val !== "null") {
                that.setState({ cnameSuffix: val })
            }
        }).catch(function () {})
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
                                ./npc install -server={row.endpoint.code}{that.state.cnameSuffix}:8024 -vkey={row.vkey} -type=tcp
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
                        <UI.Button shape={"circle"} type={"primary"}>{row.compress ? '是' : '否'}</UI.Button>
                    )
                }
            },
            {
                title: "数据加密",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <UI.Button shape={"circle"} type={"primary"}>{row.crypt ? '是' : '否'}</UI.Button>
                    )
                }
            },
            {
                title: "可用",
                key: "id",
                render: function (value, row, index) {
                    return (
                        <UI.Button shape={"circle"} type={"primary"} style={{background: row.state ? "darkseagreen" : "darkred", color: "#fff"}}>{row.state ? '是' : '否'}</UI.Button>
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
                             <UI.Button onClick={() => {
                                 var data = JSON.parse(JSON.stringify(row))
                                 data.endpoint = data.endpoint.id
                                 that.setState({
                                     editCurr: data,
                                     editShow: true
                                 })
                             }} type={"link"}>编辑</UI.Button>
                        </span>
                    )
                }
            }
        ]

        return (
            <div>
                <PageHeader title="网络终端管理" subTitle="申请网络终端并绑定服务" extra={[
                    <UI.Button key="1" type="primary" shape="round" onClick={() => {
                        that.setState({
                            editCurr: {},
                            editShow: true,
                            submitting: false
                        })
                    }}>注册客户端</UI.Button>
                ]}/>
                <div style={{color: "darkcyan", fontSize: "10px", marginBottom: "16px"}}>
                    <BellOutlined/> 免费用户可注册两个执行终端，每天总运行CU为500
                </div>
                <UI.Card>
                    <div style={{marginTop: '22px'}}>
                        <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                            <UI.Form.Item label={"执行客户端名称"} name={"name__contains"}>
                                <UI.Input placeholder={"执行客户端名称"}/>
                            </UI.Form.Item>
                            <UI.Form.Item>
                                <UI.Button type={"primary"} htmlType={"submit"}>快递搜索</UI.Button>
                            </UI.Form.Item>
                        </UI.Form>
                    </div>
                </UI.Card>

                <div style={{marginTop: '22px'}}>
                    <UI.Table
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

                <UI.Modal open={that.state.editShow} title={'客户端管理'} onCancel={() => {
                    that.setState({
                        editCurr: {},
                        editShow: false,
                        submitting: false
                    })
                }} footer={null} destroyOnHidden>
                    <UI.Form onFinish={(params => {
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
                                UI.message.success("提交信息成功")
                                that.tableDataSync(that.state.editCurr.id ? that.state.paging.pageNumber : 1)
                                that.setState({
                                    submitting: false,
                                    editShow: false,
                                    editCurr: {}
                                })
                            } else {
                                UI.message.error(resp.data.data.msg ? resp.data.data.msg : resp.data.msg)
                            }
                        })
                    })} labelCol={{span: 24}} labelAlign={"left"} initialValues={that.state.editCurr}>
                        <UI.Form.Item label={"客户端名称"} name={"remark"}
                                      rules={[{required: true, message: '客户端名称'}]}>
                            <UI.Input placeholder={"客户端名称"}/>
                        </UI.Form.Item>
                        <UI.Form.Item label={"客户端状态"} name={"state"} rules={[{required:true,message:'执行组状态'}]}>
                            <UI.Radio.Group>
                                <UI.Radio value={true}>可用</UI.Radio>
                                <UI.Radio value={false}>禁用</UI.Radio>
                            </UI.Radio.Group>
                        </UI.Form.Item>
                        <UI.Form.Item label={"执行组"} name={"endpoint"} rules={[{required: true, message: '执行组'}]}>
                            <UI.Select placeholder={"先选择你要配置的执行组"} style={{width: "100%"}} options={that.state.settings.map(item => ({value: item.id, label: item.name}))} />
                        </UI.Form.Item>
                        <UI.Form.Item label={"认证用户名"} name={"u"}
                                      rules={[{required: false, message: '认证用户名'}]} help={"留空则表示不受限制,仅限Socks5、Web、HTTP转发代理"}>
                            <UI.Input placeholder={"认证用户名"}/>
                        </UI.Form.Item>
                        <UI.Form.Item label={"认证密码"} name={"p"}
                                      rules={[{required: false, message: '认证密码'}]}  help={"留空则表示不受限制,仅限Socks5、Web、HTTP转发代理"}>
                            <UI.Input placeholder={"认证密码"}/>
                        </UI.Form.Item>
                        <UI.Form.Item label={"客户端验证密钥"} name={"vkey"}
                                      rules={[{required: false, message: '客户端验证密钥'}]}>
                            <UI.Input placeholder={"客户端验证密钥"}/>
                        </UI.Form.Item>
                        <UI.Form.Item>
                            <UI.Button htmlType={"submit"} loading={that.state.submitting} type={"primary"}
                                       block>立即提交
                            </UI.Button>
                        </UI.Form.Item>
                    </UI.Form>
                </UI.Modal>
            </div>
        )
    }
}