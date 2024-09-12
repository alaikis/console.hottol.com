import React,{Component,Fragment} from "react"
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import  {Route,Link,Routes} from "react-router-dom"
import Invoice from "./Invs"
import Orders from "../Order/Orders"
import WorkflowManage from "../../Services/Workflow/Workflow";
import WorkflowNodes from "../../Services/Workflow/Nodes";
import WorkflowForms from "../../Services/Workflow/Forms";



export default class FinanceLayout extends React.Component{
    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>费用管理中心 </h2>
                    <UI.Divider/>
                    <UI.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <UI.Menu.Item key={"bills"}>
                            <a href={"/user/finance/bills"}>支付记录</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"bizflownodes"}>
                            <a href={"/user/finance/invoice"}>消费记录</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"recharge"}>
                            <a href={"/user/finance/recharge"}>在线充值</a>
                        </UI.Menu.Item>
                    </UI.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Routes>
                        <Route exact path={`/user/finance/bills`} component={Invoice}></Route>
                        <Route exact path={`/user/finance/invoice`} component={Orders}></Route>
                    </Routes>
                </div>
            </div>
        )
    }
}