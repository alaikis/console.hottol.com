import React,{Component,Fragment} from "react";
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import SesAccounts from "./SESAccounts";
import SesDomains from "./SesDomains";

export default class SesLayout extends React.Component{
    render() {
        return (
            <Fragment>
                <ui.Row gutter={16}>
                    <ui.Col span={3}>
                        <div style={{backgroundColor:"#ffffff",margin:"-26px 0 0 -32px",padding:"26px",height:"calc(100vh - 62px)"}}>
                            <h2 style={{fontWeight:'bold',margin:"0 auto"}}>邮件服务</h2>
                            <ui.Divider/>
                            <ui.Menu mode={"inline"} style={{borderRight:"none",paddingLeft:"none"}}>
                                <ui.Menu.Item key={"7"}>
                                    <a href={"/devops/ses/domain"}>域名管理</a>
                                </ui.Menu.Item>
                                <ui.Menu.Item key={"2"}>
                                    <a href={"/devops/ses/account"}>帐户管理</a>
                                </ui.Menu.Item>
                            </ui.Menu>
                        </div>
                    </ui.Col>
                    <ui.Col span={21}>
                        <Switch>
                            <Route exact path={`/devops/ses/domain`} component={SesDomains}></Route>
                            <Route exact path={`/devops/ses/account`} component={SesAccounts}></Route>
                        </Switch>
                    </ui.Col>
                </ui.Row>
            </Fragment>
        )
    }
}