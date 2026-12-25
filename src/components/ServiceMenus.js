import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import React from "react"
import { motion } from 'framer-motion'
import {FontAwesomeIcon} from "../utils/icons"
import fas from "../utils/icons"
import { resolveMenuIcon } from "../utils/icons"
import "./style/servicemenu.css"

const { SubMenu } = UI.Menu;
export default class Menus extends React.Component{
    constructor(props) {
        super(props)
        this.state = {
            collapsed: true
        }
    }
    /**
     * 侧边栏状态修改
     */
    exchangeCollapsed = () => {
        var that = this
        this.setState({
            collapsed: !that.state.collapsed
        })
    }
    render() {
        return (
            <div style={{width:256}} id="sidebarmenu">
                <div id="sidebarbtn" style={{paddingLeft:'12px'}}>
                    <UI.Button onClick={this.exchangeCollapsed} type="link" style={{marginTop:'32px'}}>
                        <FontAwesomeIcon icon={fas.faBars}/>
                    </UI.Button>
                </div>
                <UI.Divider/>
                <UI.Menu inlineCollapsed={this.state.collapsed} mode="inline" items={[
                    {key: "service-nav", icon: <FontAwesomeIcon icon={fas.faCubes}/>, label: (
                        <motion.div
                            whileHover={{ x: 4 }}
                            whileTap={{ scale: 0.98 }}
                            transition={{ type: "spring", stiffness: 400, damping: 17 }}
                        >
                            服务导航
                        </motion.div>
                    ), popupClassName: "sidepopup", children: this.props.menus.filter(mn => mn.top === 0).map(mn => ({
                        type: "group",
                        label: mn.name,
                        key: mn.id,
                        children: this.props.menus.filter(mnn => mnn.top === mn.id).map(mnn => ({
                            key: mnn.id,
                            label: (
                                <motion.div
                                    whileHover={{ x: 4 }}
                                    whileTap={{ scale: 0.98 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                                >
                                    <a href={mnn.router}>{mnn.name}</a>
                                </motion.div>
                            )
                        }))
                    }))},
                    ...this.props.menus.filter(item => item.top === 0).map(item => ({
                        key: item.id,
                         icon: <FontAwesomeIcon icon={resolveMenuIcon(item)}/>,
                        label: (
                            <motion.div
                                whileHover={{ x: 4 }}
                                whileTap={{ scale: 0.98 }}
                                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                            >
                                <a href={item.redirect_url || item.router}>{item.name}</a>
                            </motion.div>
                        )
                    }))
                ]} />
            </div>
        )
    }
}
