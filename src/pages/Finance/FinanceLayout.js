import React,{Component,Fragment} from "react"
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import Invoice from "./Invs"
import Orders from "../Order/Orders"



export default class FinanceLayout extends React.Component{
    render() {
        return (
            <Fragment>
                <ui.Row gutter={16}>
                    <ui.Col span={3}>
                        <div style={{backgroundColor:"#ffffff",margin:"-26px 0 0 -32px",padding:"26px",height:"calc(100vh - 62px)"}}>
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
                    </ui.Col>
                    <ui.Col span={21}>
                        <Switch>
                            <Route exact path={`/user/finance/bills`} component={Invoice}></Route>
                            <Route exact path={`/user/finance/invoice`} component={Orders}></Route>
                        </Switch>
                    </ui.Col>
                </ui.Row>
            </Fragment>
        )
    }
}