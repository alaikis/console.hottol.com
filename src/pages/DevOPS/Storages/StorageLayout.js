import React,{Component,Fragment} from "react";
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import Endpoints from "./Endpoints";
import Buckets from "./Buckets";

export default class StorageLayout extends React.Component{
    render() {
        return (
            <Fragment>
                <ui.Row gutter={16}>
                    <ui.Col span={3}>
                        <div style={{backgroundColor:"#ffffff",margin:"-26px 0 0 -32px",padding:"26px",height:"calc(100vh - 62px)"}}>
                            <h2 style={{fontWeight:'bold',margin:"0 auto"}}>存储服务</h2>
                            <ui.Divider/>
                            <ui.Menu mode={"inline"} style={{borderRight:"none",paddingLeft:"none"}}>
                                <ui.Menu.Item key={"7"}>
                                    <a href={"/devops/storage/endpoint"}>存储节点</a>
                                </ui.Menu.Item>
                                <ui.Menu.Item key={"2"}>
                                    <a href={"/devops/storage/buckets"}>存储桶</a>
                                </ui.Menu.Item>
                            </ui.Menu>
                        </div>
                    </ui.Col>
                    <ui.Col span={21}>
                        <Switch>
                            <Route exact path={`/devops/storage/endpoint`} component={Endpoints}></Route>
                            <Route exact path={`/devops/storage/buckets`} component={Buckets}></Route>
                        </Switch>
                    </ui.Col>
                </ui.Row>
            </Fragment>
        )
    }
}