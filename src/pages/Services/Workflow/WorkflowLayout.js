import React,{Component,Fragment,useContext} from "react"
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import  {Route,Routes} from "react-router-dom"
import WorkflowManage from "./Workflow"
import WorkflowNodes from "./Nodes"
import WorkflowForms from "./Forms"
import {GlobalDataContext} from "../../../utils/globalData";
import SmsHome from "../Comm/Resource/Sms/SmsHome";
import SignGraph from "../Comm/Resource/Sms/SignGraph";
import SendTemplate from "../Comm/Resource/Sms/SendTemplate";
import SmsApp from "../Comm/Resource/Sms/SmsApp";
import SendSMSMessage from "../Comm/Resource/Sms/SendSMSMessage";

export default class WorkflowLayout extends React.Component{
    constructor(props) {
        super(props);
    }
    render() {
        var that = this
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>云工作流引擎</h2>
                    <UI.Divider/>
                    <UI.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <UI.Menu.Item key={"bizflowadmin"}>
                            <a href={"/biz/flow/admin"}>工作流管理</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"bizflownodes"}>
                            <a href={"/biz/flow/nodes"}>工作流节点</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"bizflowforms"}>
                            <a href={"/biz/flow/forms"}>表单管理</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"bizflowtask"}>
                            <a href={"/biz/flow/task"}>任务管理</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"bizflowlog"}>
                            <a href={"/biz/flow/logs"}>操作日志</a>
                        </UI.Menu.Item>
                    </UI.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Routes>
                        <Route exact path={`/biz/flow/admin`} component={WorkflowManage}></Route>
                        <Route exact path={`/biz/flow/nodes`} component={WorkflowNodes}></Route>
                        <Route exact path={`/biz/flow/forms`} component={WorkflowForms}></Route>
                    </Routes>
                </div>
            </div>
        )
    }
}