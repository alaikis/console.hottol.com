import React,{Component,Fragment} from "react"
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import Invoice from "./Invs"
import Orders from "../Order/Orders"
import WorkflowManage from "../BIZ/Workflow/Workflow";
import WorkflowNodes from "../BIZ/Workflow/Nodes";
import WorkflowForms from "../BIZ/Workflow/Forms";



export default class FinanceLayout extends React.Component{
    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>费用管理中心 </h2>
                    <ui.Divider/>
                    <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <ui.Menu.Item key={"bills"}>
                            <a href={"/user/finance/bills"}>支付记录</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"bizflownodes"}>
                            <a href={"/user/finance/invoice"}>消费记录</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"recharge"}>
                            <a href={"/user/finance/recharge"}>在线充值</a>
                        </ui.Menu.Item>
                    </ui.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Switch>
                        <Route exact path={`/user/finance/bills`} component={Invoice}></Route>
                        <Route exact path={`/user/finance/invoice`} component={Orders}></Route>
                    </Switch>
                </div>
            </div>
        )
    }
}