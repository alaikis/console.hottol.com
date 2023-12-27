/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/11/14
 */
import React,{Component,Fragment} from "react"
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import Domains from "./Domains";
import PortsForwarding from "./PortsForwarding";
import Client from "./Client";
import WorkflowManage from "../../Workflow/Workflow";
import WorkflowNodes from "../../Workflow/Nodes";
import WorkflowForms from "../../Workflow/Forms";



export default class InpLayout extends React.Component{
    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>内网穿透</h2>
                    <ui.Divider/>
                    <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <ui.Menu.Item key={"t1"}>
                            <a href={"/network/inp/domain"}>域名管理</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"t2"}>
                            <a href={"/network/inp/port"}>端口转化</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"t3"}>
                            <a href={"/network/inp/client"}>客户端列表</a>
                        </ui.Menu.Item>
                    </ui.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Switch>
                        <Route exact path={`/network/inp/domain`} component={Domains}></Route>
                        <Route exact path={`/network/inp/port`} component={PortsForwarding}></Route>
                        <Route exact path={`/network/inp/client`} component={Client}></Route>
                    </Switch>
                </div>
            </div>
        )
    }
}