/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/11/9
 */

import React,{Component,Fragment} from "react"
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import Registry from "./Registry";
import ExecuteGroup from "./ExecuteGroup";
import Job from "./Job";


export default class SchedulerHomepage extends React.Component{
    render() {
        return (
            <Fragment>
                <ui.Row gutter={16}>
                    <ui.Col span={3}>
                        <div style={{backgroundColor:"#ffffff",margin:"-26px 0 0 -32px",padding:"26px",height:"calc(100vh - 62px)"}}>
                            <h2 style={{fontWeight:'bold',margin:"0 auto"}}>计划任务</h2>
                            <ui.Divider/>
                            <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                                <ui.Menu.Item key={"t1"}>
                                    <a href={"/calc/scheduler/home"}>计划任务管理</a>
                                </ui.Menu.Item>
                                <ui.Menu.Item key={"t2"}>
                                    <a href={"/calc/scheduler/execute_group"}>执行分组管理</a>
                                </ui.Menu.Item>
                                <ui.Menu.Item key={"t3"}>
                                    <a href={"/calc/scheduler/registry"}>执行器管理</a>
                                </ui.Menu.Item>
                            </ui.Menu>
                        </div>
                    </ui.Col>
                    <ui.Col span={21}>
                        <div style={{textAlign:"right", marginBottom:"16px", fontSize:"10px", color:"hotpink"}}><i className={"fa fa-tags"} style={{marginRight:"8px"}}></i>配置流程：配置执行分组->挂载执行器->管理计划任务</div>
                        <Switch>
                            <Route exact path={`/calc/scheduler/execute_group`} component={ExecuteGroup}></Route>
                            <Route exact path={`/calc/scheduler/registry`} component={Registry}></Route>
                            <Route exact path={`/calc/scheduler/home`} component={Job}></Route>
                        </Switch>
                    </ui.Col>
                </ui.Row>
            </Fragment>
        )
    }
}