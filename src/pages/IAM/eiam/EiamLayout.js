import React,{Component,Fragment} from "react";
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import EiamEndpoint from "./EiamEndpoint";
import EiamGroup from "./EiamGroup";
import EiamProduct from "./EiamProduct";
export default class EiamLayout extends React.Component{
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
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>权限管理</h2>
                    <ui.Divider/>
                    <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <ui.Menu.Item key={"5"}>
                            <a href={"/user/eiam/product"}>授权产品</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"6"}>
                            <a href={"/user/eiam/endpoint"}>授权节点</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"7"}>
                            <a href={"/user/eiam/group"}>授权组</a>
                        </ui.Menu.Item>
                    </ui.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Switch>
                        <Route exact path={`/user/eiam/endpoint`} component={EiamEndpoint}></Route>
                        <Route exact path={`/user/eiam/group`} component={EiamGroup}></Route>
                        <Route exact path={`/user/eiam/product`} component={EiamProduct}></Route>
                    </Switch>
                </div>
            </div>
        )
    }
}