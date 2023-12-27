import React,{Component,Fragment,useContext} from "react"
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import WorkflowManage from "./Workflow"
import WorkflowNodes from "./Nodes"
import WorkflowForms from "./Forms"
import {GlobalDataContext} from "../../../utils/globalData";
import SmsHome from "../../DevOPS/Sms/SmsHome";
import SignGraph from "../../DevOPS/Sms/SignGraph";
import SendTemplate from "../../DevOPS/Sms/SendTemplate";
import SmsApp from "../../DevOPS/Sms/SmsApp";
import SendSMSMessage from "../../DevOPS/Sms/SendSMSMessage";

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
                    <ui.Divider/>
                    <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <ui.Menu.Item key={"bizflowadmin"}>
                            <a href={"/biz/flow/admin"}>工作流管理</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"bizflownodes"}>
                            <a href={"/biz/flow/nodes"}>工作流节点</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"bizflowforms"}>
                            <a href={"/biz/flow/forms"}>表单管理</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"bizflowtask"}>
                            <a href={"/biz/flow/task"}>任务管理</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"bizflowlog"}>
                            <a href={"/biz/flow/logs"}>操作日志</a>
                        </ui.Menu.Item>
                    </ui.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Switch>
                        <Route exact path={`/biz/flow/admin`} component={WorkflowManage}></Route>
                        <Route exact path={`/biz/flow/nodes`} component={WorkflowNodes}></Route>
                        <Route exact path={`/biz/flow/forms`} component={WorkflowForms}></Route>
                    </Switch>
                </div>
            </div>
        )
    }
}