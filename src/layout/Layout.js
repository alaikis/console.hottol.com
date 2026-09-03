import React,{Component} from "react";
import RouterView,{SSORouter} from "../routes/router";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faBell} from "@fortawesome/free-solid-svg-icons"
import * as fas from "@fortawesome/free-solid-svg-icons"

// FontAwesome icon name mapping (DB icon names -> package exports)
// Covers camelCase (faKey), dash-case (fa-cogs) and legacy (fa-file-excel-o) forms
const iconMap = {
  // legacy dash-case forms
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
  // camelCase forms as stored in DB (tb_menus.icon)
  'faKey': fas.faKey,
  'faUser': fas.faUser,
  'faUsers': fas.faUsers,
  'faBox': fas.faBox,
  'faRocket': fas.faRocket,
  'faCloud': fas.faCloud,
  'faAsterisk': fas.faAsterisk,
  'faShare': fas.faShare,
  'faSuitcase': fas.faSuitcase,
  'faCommentAlt': fas.faCommentAlt,
  'faTable': fas.faTable,
  'faFileAlt': fas.faFileAlt,
  'faPaw': fas.faPaw,
  'faSms': fas.faSms,
  'faEnvelope': fas.faEnvelope,
  'faList': fas.faList,
  'faNetworkWired': fas.faNetworkWired,
  'faWarehouse': fas.faWarehouse,
  'faComment': fas.faComment,
  'faBell': fas.faBell,
}

// 根据菜单名称动态选择图标
const getIconForMenu = (menu) => {
  const name = (menu.name || '').toLowerCase()
  const icon = (menu.icon || '').trim()

  // 优先使用数据库配置的图标
  if (icon && icon !== 'fa-cube' && icon !== 'fa-cubes' && icon !== 'fa' && icon !== '77') {
    // 1. 显式映射表（fa-xxx-o 等旧命名）
    if (iconMap[icon]) {
      return iconMap[icon]
    }
    // 2. 数据库存储的 camelCase 形式（faBox / faCommentAlt 等）直接匹配
    if (fas[icon]) {
      return fas[icon]
    }
    // 3. kebab-case 形式（fa-cogs / fa-paint-brush）转 PascalCase 匹配
    const pascal = icon
      .replace(/^fa-/, '')
      .split('-')
      .map(seg => seg.charAt(0).toUpperCase() + seg.slice(1))
      .join('')
    const lookup = 'fa' + pascal
    if (fas[lookup]) {
      return fas[lookup]
    }
    return fas.faCube
  }

  // 根据名称推断图标
  if (name.includes('报表') || name.includes('report') || name.includes('模板')) {
    return fas.faFileExcel
  }
  if (name.includes('记录') || name.includes('record') || name.includes('日志')) {
    return fas.faList
  }
  if (name.includes('用户') || name.includes('user') || name.includes('人员')) {
    return fas.faUsers
  }
  if (name.includes('授权') || name.includes('grant') || name.includes('oauth')) {
    return fas.faKey
  }
  if (name.includes('应用') || name.includes('app') || name.includes('开发')) {
    return fas.faCode
  }
  if (name.includes('工作流') || name.includes('workflow') || name.includes('流程')) {
    return fas.faProjectDiagram
  }
  if (name.includes('短信') || name.includes('sms') || name.includes('消息')) {
    return fas.faEnvelope
  }
  if (name.includes('邮件') || name.includes('email') || name.includes('ses')) {
    return fas.faPaperPlane
  }
  if (name.includes('存储') || name.includes('storage') || name.includes('对象')) {
    return fas.faDatabase
  }
  if (name.includes('调度') || name.includes('scheduler') || name.includes('定时')) {
    return fas.faClock
  }
  if (name.includes('网络') || name.includes('network') || name.includes('inp')) {
    return fas.faNetworkWired
  }
  if (name.includes('爬虫') || name.includes('crawler') || name.includes('采集')) {
    return fas.faSpider
  }
  if (name.includes('翻译') || name.includes('translate') || name.includes('语料')) {
    return fas.faLanguage
  }
  if (name.includes('商城') || name.includes('market') || name.includes('采购')) {
    return fas.faShoppingCart
  }
  if (name.includes('订单') || name.includes('order')) {
    return fas.faShoppingBag
  }
  if (name.includes('财务') || name.includes('finance') || name.includes('发票')) {
    return fas.faFileInvoiceDollar
  }
  if (name.includes('企业') || name.includes('corp') || name.includes('公司')) {
    return fas.faBuilding
  }
  if (name.includes('推送') || name.includes('push')) {
    return fas.faBell
  }
  if (name.includes('备份') || name.includes('backup')) {
    return fas.faArchive
  }
  if (name.includes('安全') || name.includes('security')) {
    return fas.faShieldAlt
  }
  if (name.includes('仪表')) {
    return fas.faTachometerAlt
  }
  
  return fas.faCube
}
import {Select,Dropdown,Badge,Spin,Menu,Button,Divider} from "antd";
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import {createBrowserHistory } from "history"
import HttpPost from "../utils/request";
import { Loading } from "../utils/loading";
import { RouterProvider } from 'react-router-dom'
const {Option} = Select;
const history = createBrowserHistory()
const { SubMenu } = Menu;
export default class Layout extends Component{
    constructor(props) {
        super(props);
        this.state={
            extendList: [],
            NotifyCount: 0,
            menuList: [],
            productMenu: [],
            showSideBar: true,
            staf: {nickName: 'User'},
            extendMenu: [],
            collapsed: true,
            sidewidth: "46px",
            webPadding: "12px",
            siblingNavLinks: [],
            parentNode: null
        }
    };
    componentDidMount() {
        this.getUserMenu()
        this.getCurrStaff()
        this.appInitial()
    }

    /**
     * 应用初始化
     */
    appInitial () {
        var that = this
        var defaultSidebarWidth = localStorage.getItem("sidebar-width") ? localStorage.getItem("sidebar-width") : "46px"
        that.setState({
            sidewidth: defaultSidebarWidth
        })
        React.sidewidth = defaultSidebarWidth
        if (defaultSidebarWidth !== "46px") {
            that.setState({
                collapsed: false
            })
        }
    }
    /**
     * 当前登陆员工
     */
    getCurrStaff=()=>{
        var that = this
        HttpPost('system/user/current').then(function (resp) {
            that.setState({
                staf: resp.data.data || {nickName: 'User'}
            })
        }).catch(() => {
            that.setState({
                staf: {nickName: 'User'}
            })
        })
    }
    /**
     * 获得员工目录
     */
    getUserMenu = () =>{
        var that = this
        HttpPost("system/user/menu/list").then(function (res) {
            var menus = Array.isArray(res.data.data) ? res.data.data : []
            that.setState({
                menuList: menus
            })
            setTimeout(() => {
                that.getParentNavNode()
            }, 200)
        }).catch(() => {
            that.setState({
                menuList: []
            })
        })
    }
     /**
     *侧边栏状态修改
     */
    exchangeCollapsed = () => {
        var that = this
        var sidebarWidth = !that.state.collapsed ? "46px" : "256px"
        this.setState({
            collapsed: !that.state.collapsed,
            sidewidth: sidebarWidth
        })
        localStorage.setItem("sidebar-width", sidebarWidth)
        React.sidewidth = sidebarWidth
    }
    /**
     * 获得级目录
     * @returns {string|null}
     */
    getParentNavNode= ()=> {
        var that = this
        if (!Array.isArray(this.state.menuList) || this.state.menuList.length === 0) {
            that.setState({
                parentNode: null
            })
            return
        }
        var currentUrl = window.location.pathname // 获取当前URL
        if (currentUrl === '/') {
            that.setState({
                parentNode: null
            })
            return
        }

        var parentNodeMapping = {}
        var NodeRouteMapping = {}
        var NodeIdMapping = {}
        that.state.menuList.forEach(item =>  {
            NodeRouteMapping[item.router] = item
            NodeIdMapping[item.id] = item
            if (item.top !== 0) {
                if (!parentNodeMapping[item.top]) {
                    parentNodeMapping[item.top] = []
                }
                if (!parentNodeMapping[item.top].includes(item.id)) {
                    parentNodeMapping[item.top].push(item)
                }
            }
        })

        if (NodeRouteMapping[currentUrl]) {
            var currentNode = NodeRouteMapping[currentUrl]
            if (currentNode.top !== 0) {
                var node =  {
                    currentNode: currentNode,
                    parentNode: NodeIdMapping[currentNode.top],
                    children: parentNodeMapping[currentNode.top]
                }
                // 调试日志已移除
                // console.log(node)
                that.setState({
                    parentNode: node
                })
                return
            }
        }
        that.setState({
            parentNode: null
        })
    }

    render() {
        var that = this
        var currpath = history.location.pathname;
        var menuList = Array.isArray(this.state.menuList) ? this.state.menuList : [];
        if (currpath === '/sso') {
            return (
                <div id="sign" style={{height:"100vh",width:"100vw",backgroundColor:"rgba(0,0,0,.7)",textAlign:"center", padding:"25vh"}}>
                    <Spin size="large" tip="Verifying Your Information..."/>
                    <SSORouter/>
                </div>
            )
        } else {
            return (
                <div id="app">
                    <div id="pc-web-header">
                        <ul id={"pc-web-header-left"}>
                            <li>
                                <FontAwesomeIcon icon={fas.faBars} onClick={this.exchangeCollapsed}/>
                            </li>
                            <li>
                                <a href="/" style={{textDecoration:'none'}}>
                                    <span style={{color:'#FFFFFF',fontSize:'18px',fontWeight:'600'}}>HOTTOL 河图洛书</span>
                                </a>
                            </li>
                            <li>
                                <Select defaultValue="中文简体" style={{ width: '160PX',borderRadius:'16px' }} size={"small"} options={[{value: "zh_CN", label: "中文简体"}, {value: "zh_Tw", label: "中文繁体"}, {value: "en", label: "ENGLISH"}]} />
                            </li>
                        </ul>
                        <div id={"top-center"} style={{flex: 1}}></div>
                        <div id={"top-right"}>
                            <Menu mode="horizontal" style={{backgroundColor:'rgba(250,250,250, 0)',borderBottom:'none',color:'#FFFFFF'}} items={[
                                {key: "finance", label: "费用与成本", children: [
                                    {key: "iamfinanceinvoice", label: <a href="/user/finance/bills" rel="noopener noreferrer">支付记录</a>},
                                    {key: "iamorderlist", label: <a href="/user/finance/invoice" rel="noopener noreferrer">消费流水</a>},
                                    {key: "iamfinancerecharge", label: <a href="/user/finance/recharge" rel="noopener noreferrer">在线充值</a>},
                                ]},
                                {key: "corp", label: "企业与组织", children: [
                                    {key: "iamcorpinfo", label: <a href="/Self/corp/info" rel="noopener noreferrer">企业管理</a>},
                                    {key: "iamcorpstaf", label: <a href="/Self/corp/staf" rel="noopener noreferrer">员工管理</a>},
                                    {key: "corpbu", label: <a href="/Self/corp/bu" rel="noopener noreferrer">组织管理</a>},
                                ]},
                                {key: "help", label: "帮助", children: [
                                    {key: "iamhelp", label: <a href="https://support.alaikis.com" target="_blank" rel="noopener noreferrer">帮助中心</a>},
                                    {key: "iamworkorder", label: <a href="/case/workorder" rel="noopener noreferrer">创建工单</a>},
                                    {key: "iamadvance", label: <a href="/case/advance" rel="noopener noreferrer">专家服务</a>},
                                ]},
                                {key: "user", label: '您好! ' + (this.state.staf?.nickName || 'User'), children: [
                                    {key: "iaminfo", label: <a href="/Services/Authorize/IAM/info" rel="noopener noreferrer">基本信息</a>},
                                    {key: "iamsecurity", label: <a href="/Services/Authorize/IAM/security" rel="noopener noreferrer">安全管理</a>},
                                    {key: "logout", label: <Button style={{color:'black',padding:'0'}} type="link" onClick={()=>{
                                        localStorage.removeItem("appToken");
                                        Loading()
                                        setTimeout(function () {
                                            window.location.reload()
                                        }, 5000)
                                    }}>退出登陆</Button>},
                                ]},
                                {key: "notify", label: <Badge count={this.state.NotifyCount} overflowCount={9} dot={true} size="small" showZero>
                                    <FontAwesomeIcon icon={faBell} style={{fontSize:'16px'}}/>
                                </Badge>},
                            ]} />
                        </div>
                    </div>

                    <div id="sidebar" style={{width: this.state.sidewidth}}>
                        <UI.Menu inlineCollapsed={this.state.collapsed}
                                  defaultOpenKeys={['8']}
                                  defaultSelectedKeys={['1']}
                                  mode="inline"
                                  items={[
                             {key: 'all-full-menu', id: "full-menu", icon: <FontAwesomeIcon icon={fas.faGem}/>, label: that.state.collapsed ? '' : '服务导航', popupClassName: "sidepopup", children: menuList.filter(mn => mn.top === 0).map(mn => ({
                                 type: "group",
                                 className: "full_menu_item",
                                 label: mn.name,
                                 key: mn.id,
                                 children: menuList.filter(mnn => mnn.top === mn.id).map(mnn => ({
                                     key: `${mn.id}-${mnn.id}`,
                                     label: <a href={mnn.redirect_url ? mnn.redirect_url : mnn.router}>{mnn.name}</a>
                                 }))
                             }))},
                              ...menuList.filter(item => item.top === 0).map(item => ({
                                  key: item.id,
                                  icon: <FontAwesomeIcon icon={getIconForMenu(item)}/>,
                                  label: that.state.collapsed ? '' : item.name,
                                  children: menuList.filter(sub => sub.top === item.id).map(sub => ({
                                      key: sub.id,
                                      label: <a href={sub.redirect_url ? sub.redirect_url : sub.router}>{sub.name}</a>
                                  }))
                              }))
                          ]} />
                    </div>
                    {that.state.parentNode &&
                      <div id={"sub-service"} style={{
                          width: "var(--sub-service-width)",
                          position: "fixed",
                          left: React.sidewidth,
                          top: "var(--primary-head-height)"
                      }}>
                          <h2 style={{ fontWeight: 'bold', margin: "0 auto", fontSize: '1em' }}>
                              <i className={"fa fa-sitemap"} style={{marginRight: "8px"}}></i> {that.state.parentNode?.parentNode?.name || ''}
                          </h2>
                          <UI.Divider />
                          <UI.Menu mode={"inline"} style={{ borderRight: "none" }} items={that.state.parentNode.children.map((item, index) => ({
                              key: index,
                              label: <a href={item.router}>{item.name}</a>
                          }))} />
                      </div>
                    }
                    <div id={"webapp-body"} style={that.state.parentNode ?
                      {
                          width: `calc(100vw - ${this.state.sidewidth} - var(--sub-service-width))`,
                          position: "fixed",
                          left: `calc(${this.state.sidewidth} +  var(--sub-service-width))`,
                          padding: this.state.webPadding
                      }
                      :
                      {
                          width: `calc(100vw - ${this.state.sidewidth})`,
                          position: "fixed",
                          left: this.state.sidewidth,
                          padding: this.state.webPadding
                      }

                    }>
                        <RouterProvider router={RouterView}></RouterProvider>
                    </div>
                </div>
            )
        }
    }
}
