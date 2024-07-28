import React,{Component,Fragment} from "react";
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import  {Route,Link,Routes} from "react-router-dom"
import Saas from "./Saas";
import SaasServices from "./SaasServices";
export default class SaasLayout extends React.Component{ v
    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>软件即服务</h2>
                    <UI.Divider/>
                    <UI.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <UI.Menu.Item key={"7"}>
                            <a href={"/services/saas/home"}>产品采购</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"2"}>
                            <a href={"/services/saas/list"}>服务列表</a>
                        </UI.Menu.Item>
                    </UI.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Routes>
                        <Route exact path={`/services/saas/home`} component={Saas}></Route>
                        <Route exact path={`/services/saas/list`} component={SaasServices}></Route>
                    </Routes>
                </div>
            </div>
        )
    }
}