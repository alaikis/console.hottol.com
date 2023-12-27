import React,{Component,Fragment} from "react";
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import Saas from "./Saas";
import SaasServices from "./SaasServices";
import WorkflowManage from "../../BIZ/Workflow/Workflow";
import WorkflowNodes from "../../BIZ/Workflow/Nodes";
import WorkflowForms from "../../BIZ/Workflow/Forms";
export default class SaasLayout extends React.Component{
    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>软件即服务</h2>
                    <ui.Divider/>
                    <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <ui.Menu.Item key={"7"}>
                            <a href={"/services/saas/home"}>产品采购</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"2"}>
                            <a href={"/services/saas/list"}>服务列表</a>
                        </ui.Menu.Item>
                    </ui.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Switch>
                        <Route exact path={`/services/saas/home`} component={Saas}></Route>
                        <Route exact path={`/services/saas/list`} component={SaasServices}></Route>
                    </Switch>
                </div>
            </div>
        )
    }
}