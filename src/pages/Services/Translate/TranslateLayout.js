/**
 * author: Alex Lai
 * Support Website: https://laialex.com
 * Email: alex@laialex.com
 * Create Time: 2024/1/4
 */
import React,{Component,Fragment,useContext} from "react"
import * as ui from 'antd'
import  {Switch,Route,Link} from "react-router-dom"
import CorpusGroup from "./CorpusGroup";
import Corpus from "./Corpus";

export default class TranslateLayout extends React.Component{
    constructor(props) {
        super(props);
    }
    render() {
        var that = this
        return (
            <div>
                <div id={"sub-service"} style={{width: "var(--sub-service-width)", position: "fixed", left: React.sidewidth, top: "var(--primary-head-height)"}}>
                    <h2 style={{fontWeight:'bold',margin:"0 auto"}}>私有化智能翻译</h2>
                    <ui.Divider/>
                    <ui.Menu mode={"inline"} style={{borderRight:"none"}}>
                        <ui.Menu.Item key={"1"}>
                            <a href={"/ai/translate/group"}>语料组</a>
                        </ui.Menu.Item>
                        <ui.Menu.Item key={"2"}>
                            <a href={"/ai/translate/list"}>翻译清单</a>
                        </ui.Menu.Item>
                    </ui.Menu>
                </div>
                <div id={"sub-app-view"} style={{width: `calc(100vw - var(--sub-service-width) - ${React.sidewidth})`, position: "fixed", left: `calc(${React.sidewidth} + var(--sub-service-width))`, top: "var(--primary-head-height)"}}>
                    <Switch>
                        <Route exact path={`/ai/translate/group`} component={CorpusGroup}></Route>
                        <Route exact path={`/ai/translate/list`} component={Corpus}></Route>
                    </Switch>
                </div>
            </div>
        )
    }
}