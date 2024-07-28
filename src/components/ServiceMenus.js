import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import React from "react"
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome"
import "./style/servicemenu.css"
import * as fa from "@fortawesome/fontawesome-free-solid"
const { SubMenu } = UIMenu;
export default class Menus extends React.Component{
    constructor(props) {
        super(props)
        this.state = {
            collapsed: true
        }
    }
    /**
     *侧边栏状态修改
     */
    exchangeCollapsed = () => {
        var that = this
        this.setState({
            collapsed: !that.state.collapsed
        })
    }
    render() {
        return (
            <div style={{with:256}} id="sidebarmenu">
                <div id="sidebarbtn" style={{paddingLeft:'12px'}}>
                    <UI.Button onClick={this.exchangeCollapsed} type="link" style={{marginTop:'32px'}}>
                        <FontAwesomeIcon icon={fa.faBars}/>
                    </UI.Button>
                </div>
                <UI.Divider/>
                <UI.Menu inlineCollapsed={this.state.collapsed} mode="ineline">
                    <SubMenu icon={<FontAwesomeIcon icon={fa.faCubes}/>} title="服务导航" popupClassName="sidepopup">
                        {this.props.menus.map(mn => {
                            if (mn.top === 0 ) {
                                return (
                                    <UI.Menu.ItemGroup title={mn.name} key={mn.id}>
                                        {this.props.menus.map(mnn => {
                                            if(mnn.top === mn.id) {
                                                return (
                                                    <UI.Menu.Item key={mnn.id}>
                                                        <a href={mnn.router}>{mnn.name}</a>
                                                    </UI.Menu.Item>
                                                )
                                            }
                                        })}
                                    </UI.Menu.ItemGroup>
                                )
                            }
                        })}
                    </SubMenu>
                    {this.props.menus.map(item => {
                        if (item.top ===0) {
                            return (
                                <UI.Menu.Item key={item.id} icon={<FontAwesomeIcon icon={fa[item.icon]}/>}>
                                    <a href={item.redriect}>{item.name}</a>
                                </UI.Menu.Item>
                            )
                        }
                    })}
                </UI.Menu>
            </div>
        )
    }
}
