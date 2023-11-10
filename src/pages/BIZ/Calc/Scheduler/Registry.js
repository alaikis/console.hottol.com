/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/11/9
 */

import React,{Component} from "react";
import * as ui from "antd";
import apis from "../../../../utils/apis";
import {BellOutlined} from "@ant-design/icons";



const {TextArea} = ui.Input

export default class Registry extends Component{
    constructor() {
        super();
        this.state = {
            tableData: [],
            tablePager: {total: 0,pageNumber: 1},
            tableLoad: false,
            searchKey: {},
            editShow: false,
            editCurr: {},
            submitting: false,
        }
    }

    render() {
        var that = this
        return (
            <div>
                <ui.PageHeader title="执行客户端管理" subTitle="手机挂载执行器到分发中心" extra={[
                    <ui.Button  key="1" type="primary" shape="round" onClick={()=>{
                        that.setState({
                            editCurr: {},
                            editShow: true,
                            submitting: false
                        })
                    }}>注册客户端</ui.Button>
                ]}/>
                <div style={{color:"red", fontSize:"10px",marginBottom:"16px"}}><BellOutlined /> 免费用户可创建一个执行组</div>
                <ui.Card>
                    <div style={{marginTop:'22px'}}>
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

                <ui.Modal visible={that.state.editShow} title={'定时任务执行客户端名称'} onCancel={()=>{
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
                        apis.schedulerExecuteRegistry(params).then(resp => {
                            that.setState({
                                submitting: false
                            })
                            if (resp.data.code === 200 && resp.data.data.code === 200) {
                                ui.message.success("提交信息成功")
                                that.GetTable(that.state.editCurr.id ? that.state.tablePage.currPage : 1)
                                that.setState({
                                    submitting: false,
                                    editShow: false,
                                    editCurr: {}
                                })
                            } else {
                                ui.message.error(resp.data.msg)
                            }
                        })
                    })} labelCol={{span:24}} labelAlign={"left"} initialValues={that.state.editCurr}>
                        <ui.Form.Item label={"执行客户端名称"} name={"name"} rules={[{required:true,message:'执行客户端名称'}]}>
                            <ui.Input placeholder={"执行客户端名称"}/>
                        </ui.Form.Item>
                        <ui.Form.Item label={"执行客户端名称"} name={"state"} rules={[{required:true,message:'执行客户端名称'}]}>
                            <ui.Radio.Group>
                                <ui.Radio value={true}>可用</ui.Radio>
                                <ui.Radio value={false}>禁用</ui.Radio>
                            </ui.Radio.Group>
                        </ui.Form.Item>
                        <ui.Form.Item label={"执行器"} name={"value"} help="地址样式:http://ip:8999" rules={[{required:true,message:'执行器'}]}>
                            <ui.Input placeholder={"执行器"}/>
                        </ui.Form.Item>
                        <ui.Form.Item>
                            <ui.Button htmlType={"submit"} loading={that.state.hanldeLoading} type={"primary"} block>提交工作流节点信息</ui.Button>
                        </ui.Form.Item>
                    </ui.Form>
                </ui.Modal>
            </div>
        )
    }
}