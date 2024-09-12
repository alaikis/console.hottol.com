/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/11/9
 */

import React,{Component,Fragment} from "react"
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import  {Route,Routes} from "react-router-dom"
import Registry from "./Registry";
import ExecuteGroup from "./ExecuteGroup";
import Job from "./Job";


export default class SchedulerHomepage extends React.Component{
    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>计划任务</h2>
                    <UI.Divider/>
                    <UI.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <UI.Menu.Item key={"t1"}>
                            <a href={"/calc/scheduler/home"}>计划任务管理</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"t2"}>
                            <a href={"/calc/scheduler/execute_group"}>执行分组管理</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"t3"}>
                            <a href={"/calc/scheduler/registry"}>执行器管理</a>
                        </UI.Menu.Item>
                    </UI.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Routes>
                        <Route exact path={`/calc/scheduler/execute_group`} component={ExecuteGroup}></Route>
                        <Route exact path={`/calc/scheduler/registry`} component={Registry}></Route>
                        <Route exact path={`/calc/scheduler/home`} component={Job}></Route>
                    </Routes>
                </div>
            </div>
        )
    }
}