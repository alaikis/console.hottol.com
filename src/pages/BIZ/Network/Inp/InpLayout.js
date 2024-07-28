/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/11/14
 */
import React,{Component,Fragment} from "react"
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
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
                    <UI.Divider/>
                    <UI.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <UI.Menu.Item key={"t1"}>
                            <a href={"/network/inp/domain"}>域名管理</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"t2"}>
                            <a href={"/network/inp/port"}>端口转化</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"t3"}>
                            <a href={"/network/inp/client"}>客户端列表</a>
                        </UI.Menu.Item>
                    </UI.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Routes>
                        <Route exact path={`/network/inp/domain`} element={Domains}></Route>
                        <Route exact path={`/network/inp/port`} element={PortsForwarding}></Route>
                        <Route exact path={`/network/inp/client`} element={Client}></Route>
                    </Routes>
                </div>
            </div>
        )
    }
}