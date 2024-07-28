import React,{Component,Fragment} from "react";
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import  {Route,Routes} from "react-router-dom"
import Endpoints from "./Endpoints";
import Buckets from "./Buckets";
import WorkflowManage from "../../BIZ/Workflow/Workflow";
import WorkflowNodes from "../../BIZ/Workflow/Nodes";
import WorkflowForms from "../../BIZ/Workflow/Forms";

export default class StorageLayout extends React.Component{
    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>存储服务</h2>
                    <UI.Divider/>
                    <UI.Menu mode={"inline"} style={{borderRight:"none",paddingLeft:"none"}}>
                        <UI.Menu.Item key={"7"}>
                            <a href={"/devops/storage/endpoint"}>存储节点</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"2"}>
                            <a href={"/devops/storage/buckets"}>存储桶</a>
                        </UI.Menu.Item>
                    </UI.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Routes>
                        <Route exact path={`/devops/storage/endpoint`} component={Endpoints}></Route>
                        <Route exact path={`/devops/storage/buckets`} component={Buckets}></Route>
                    </Routes>
                </div>
            </div>
        )
    }
}