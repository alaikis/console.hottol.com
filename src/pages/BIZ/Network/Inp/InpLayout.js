/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2023/11/14
 */
import React,{Component,Fragment} from "react"
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import Domains from "./Domains";
import PortsForwarding from "./PortsForwarding";
import Client from "./Client";



export default class InpLayout extends React.Component{
    render() {
        return (
            <Fragment>
                <ui.Row gutter={16}>
                    <ui.Col span={3}>
                        <div style={{backgroundColor:"#ffffff",margin:"-26px 0 0 -32px",padding:"26px",height:"calc(100vh - 62px)"}}>
                            <h2 style={{fontWeight:'bold',margin:"0 auto"}}>内网穿透</h2>
                            <ui.Divider/>
                            <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                                <ui.Menu.Item key={"t1"}>
                                    <a href={"/network/inp/domain"}>域名管理</a>
                                </ui.Menu.Item>
                                <ui.Menu.Item key={"t2"}>
                                    <a href={"/network/inp/port"}>端口转化</a>
                                </ui.Menu.Item>
                                <ui.Menu.Item key={"t3"}>
                                    <a href={"/network/inp/client"}>客户端列表</a>
                                </ui.Menu.Item>
                            </ui.Menu>
                        </div>
                    </ui.Col>
                    <ui.Col span={21}>
                        <Switch>
                            <Route exact path={`/network/inp/domain`} component={Domains}></Route>
                            <Route exact path={`/network/inp/port`} component={PortsForwarding}></Route>
                            <Route exact path={`/network/inp/client`} component={Client}></Route>
                        </Switch>
                    </ui.Col>
                </ui.Row>
            </Fragment>
        )
    }
}