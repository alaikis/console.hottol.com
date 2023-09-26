import React,{Component,Fragment} from "react";
import * as ui from 'antd'
import RouterView from "../../routes/router";
import  {Switch,Route,Link} from "react-router-dom"
import SmsHome from "./Sms/SmsHome";
import SignGraph from "./Sms/SignGraph";
import SendTemplate from "./Sms/SendTemplate";
import SmsApp from "./Sms/SmsApp";
export default class SmsLayout extends React.Component{
    render() {
        return (
            <Fragment>
                <ui.Row gutter={16}>
                    <ui.Col span={3}>
                        <div style={{backgroundColor:"#ffffff",margin:"-26px 0 0 -32px",padding:"26px",height:"calc(100vh - 62px)"}}>
                            <h2 style={{fontWeight:'bold',margin:"0 auto"}}>短信服务</h2>
                            <ui.Divider/>
                            <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                                {/*<ui.Menu.Item key={"1"}>*/}
                                {/*    <a href={"/devops/sms/home"}>短信门户</a>*/}
                                {/*</ui.Menu.Item>*/}
                                <ui.Menu.Item key={"7"}>
                                    <a href={"/devops/sms/application"}>短信应用</a>
                                </ui.Menu.Item>
                                <ui.Menu.Item key={"2"}>
                                    <a href={"/devops/sms/sign"}>短信签名</a>
                                </ui.Menu.Item>
                                <ui.Menu.Item key={"3"}>
                                    <a href={"/devops/sms/template"}>短信模板</a>
                                </ui.Menu.Item>
                                {/*<ui.Menu.Item key={"6"}>*/}
                                {/*    <a href={"/devops/sms/user"}>用户组</a>*/}
                                {/*</ui.Menu.Item>*/}
                                {/*<ui.Menu.Item key={"4"}>*/}
                                {/*    <a href={"/devops/sms/groupsend"}>批量发送</a>*/}
                                {/*</ui.Menu.Item>*/}
                                {/*<ui.Menu.Item key={"5"}>*/}
                                {/*    <a href={"/devops/sms/record"}>发送历史</a>*/}
                                {/*</ui.Menu.Item>*/}
                            </ui.Menu>
                        </div>
                    </ui.Col>
                    <ui.Col span={21}>
                        <Switch>
                            <Route exact path={`/devops/sms/home`} component={SmsHome}></Route>
                            <Route exact path={`/devops/sms/sign`} component={SignGraph}></Route>
                            <Route exact path={`/devops/sms/template`} component={SendTemplate}></Route>
                            <Route exact path={`/devops/sms/application`} component={SmsApp}></Route>
                        </Switch>
                    </ui.Col>
                </ui.Row>
            </Fragment>
        )
    }
}