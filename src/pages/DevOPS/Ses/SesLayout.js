import React,{Component,Fragment} from "react";
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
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
                    <ui.Divider/>
                    <ui.Menu mode={"inline"} style={{borderRight:"none",paddingLeft:"none"}}>
                        <ui.Menu.Item key={"1"}>
                            <a href={"/devops/ses/records"}>发件记录</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"7"}>
                            <a href={"/devops/ses/domain"}>域名管理</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"2"}>
                            <a href={"/devops/ses/account"}>帐户管理</a>
                        </ui.Menu.Item>
                    </ui.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Switch>
                        <Route exact path={`/devops/ses/domain`} component={SesDomains}></Route>
                        <Route exact path={`/devops/ses/account`} component={SesAccounts}></Route>
                        <Route exact path={`/devops/ses/records`} component={SesRecords}></Route>
                    </Switch>
                </div>
            </div>
        )
    }
}