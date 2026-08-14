import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import React from "react"
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome"
import "./style/servicemenu.css"
import * as fas from "@fortawesome/free-solid-svg-icons"

// FontAwesome icon name mapping
const iconMap = {
  'fa-file-excel-o': fas.faFileExcel,
  'fa-cubes': fas.faCubes,
  'fa-database': fas.faDatabase,
  'fa-cogs': fas.faCogs,
  'fa-paint-brush': fas.faPaintBrush,
  'fa-cloud': fas.faCloud,
  'fa-user': fas.faUser,
  'fa-file': fas.faFile,
  'fa-envelope': fas.faEnvelope,
  'fa-sms': fas.faSms,
  'fa-bell': fas.faBell,
  'fa-gem': fas.faGem,
  'fa-bars': fas.faBars,
  'fa-sitemap': fas.faSitemap,
  'fa-cog': fas.faCog,
  'fa-home': fas.faHome,
}
const getIcon = (name) => iconMap[name] || fas.faCube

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
                <UI.Menu inlineCollapsed={this.state.collapsed} mode="ineline" items={[
                    {key: "service-nav", icon: <FontAwesomeIcon icon={fa.faCubes}/>, label: "服务导航", popupClassName: "sidepopup", children: this.props.menus.filter(mn => mn.top === 0).map(mn => ({
                        type: "group",
                        label: mn.name,
                        key: mn.id,
                        children: this.props.menus.filter(mnn => mnn.top === mn.id).map(mnn => ({
                            key: mnn.id,
                            label: <a href={mnn.router}>{mnn.name}</a>
                        }))
                    }))},
                    ...this.props.menus.filter(item => item.top === 0).map(item => ({
                        key: item.id,
                        icon: <FontAwesomeIcon icon={getIcon(item.icon)}/>,
                        label: <a href={item.redriect}>{item.name}</a>
                    }))
                ]} />
            </div>
        )
    }
}
