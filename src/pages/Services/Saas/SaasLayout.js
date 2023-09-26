import React,{Component,Fragment} from "react";
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import Saas from "./Saas";
import SaasServices from "./SaasServices";
export default class SaasLayout extends React.Component{
    render() {
        return (
            <Fragment>
                <ui.Row gutter={16}>
                    <ui.Col span={3}>
                        <div style={{backgroundColor:"#ffffff",margin:"-26px 0 0 -32px",padding:"26px",height:"calc(100vh - 62px)"}}>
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
                    </ui.Col>
                    <ui.Col span={21}>
                        <Switch>
                            <Route exact path={`/services/saas/home`} component={Saas}></Route>
                            <Route exact path={`/services/saas/list`} component={SaasServices}></Route>
                        </Switch>
                    </ui.Col>
                </ui.Row>
            </Fragment>
        )
    }
}