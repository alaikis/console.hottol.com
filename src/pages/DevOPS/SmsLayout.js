import React,{Component,Fragment} from "react";
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import RouterView from "../../routes/router";
import  {Route,Link,Routes} from "react-router-dom"
import SmsHome from "./Sms/SmsHome";
import SignGraph from "./Sms/SignGraph";
import SendTemplate from "./Sms/SendTemplate";
import SmsApp from "./Sms/SmsApp";
import SendSMSMessage from "./Sms/SendSMSMessage";
import SmsRecord from "./Sms/SmsRecord";
export default class SmsLayout extends React.Component{
    constructor(props) {
        super(props);
    }
    componentDidMount() {
        console.log(this.props)
    }

    render() {
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>短信服务</h2>
                    <UI.Divider/>
                    <UI.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <UI.Menu.Item key={"6"}>
                            <a href={"/devops/sms/record"}>发送记录</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"7"}>
                            <a href={"/devops/sms/application"}>短信应用</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"2"}>
                            <a href={"/devops/sms/sign"}>短信签名</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"3"}>
                            <a href={"/devops/sms/template"}>短信模板</a>
                        </UI.Menu.Item>
                        <UI.Menu.Item key={"4"}>
                            <a href={"/devops/sms/send"}>短信推送</a>
                        </UI.Menu.Item>
                    </UI.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Routes>
                        <Route exact path={`/devops/sms/home`} component={SmsHome}></Route>
                        <Route exact path={`/devops/sms/sign`} component={SignGraph}></Route>
                        <Route exact path={`/devops/sms/template`} component={SendTemplate}></Route>
                        <Route exact path={`/devops/sms/application`} component={SmsApp}></Route>
                        <Route exact path={`/devops/sms/send`} component={SendSMSMessage}></Route>
                        <Route exact path={`/devops/sms/record`} component={SmsRecord}></Route>
                    </Routes>
                </div>
            </div>
        )
    }
}