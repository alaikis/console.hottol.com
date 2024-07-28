import React,{Component,Fragment} from "react";
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import  {Route,Routes} from "react-router-dom"
import SesAccounts from "./SESAccounts";
import SesDomains from "./SesDomains";
import WorkflowManage from "../../BIZ/Workflow/Workflow";
import WorkflowNodes from "../../BIZ/Workflow/Nodes";
import WorkflowForms from "../../BIZ/Workflow/Forms";
import SesRecords from "./SesRecords";

export default class SesLayout extends React.Component{
    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>邮件服务</h2>
                    <UI.Divider/>
                    <UI.Menu mode={"inline"} style={{borderRight:"none",paddingLeft:"none"}}>
                        <UI.Menu.Item key={"1"}>
                            <a href={"/devops/ses/records"}>发件记录</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"7"}>
                            <a href={"/devops/ses/domain"}>域名管理</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"2"}>
                            <a href={"/devops/ses/account"}>帐户管理</a>
                        </UI.Menu.Item>
                    </UI.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Routes>
                        <Route exact path={`/devops/ses/domain`} component={SesDomains}></Route>
                        <Route exact path={`/devops/ses/account`} component={SesAccounts}></Route>
                        <Route exact path={`/devops/ses/records`} component={SesRecords}></Route>
                    </Routes>
                </div>
            </div>
        )
    }
}