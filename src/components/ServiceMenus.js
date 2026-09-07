import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import React from "react"
import {FontAwesomeIcon} from "../utils/icons"
import "./style/servicemenu.css"
import * as fas from "../utils/icons"

// 统一的图标映射表 - 修复侧边栏图标重复问题
const iconMap = {
  // 文件相关
  'fa-file-excel-o': fas.faFileExcel,
  'fa-file-excel': fas.faFileExcel,
  'fa-file-pdf': fas.faFilePdf,
  'fa-file-word': fas.faFileWord,
  'fa-file-alt': fas.faFileAlt,
  'fa-file': fas.faFile,
  // 数据库相关
  'fa-database': fas.faDatabase,
  'fa-server': fas.faServer,
  // 系统相关
  'fa-cogs': fas.faCogs,
  'fa-cog': fas.faCog,
  'fa-gears': fas.faGears,
  // 'fa-settings': fas.faSettings, // 移除不存在的图标
  // 云相关
  'fa-cloud': fas.faCloud,
  'fa-cloud-upload': fas.faCloudUploadAlt,
  'fa-cloud-download': fas.faCloudDownloadAlt,
  // 用户相关
  'fa-user': fas.faUser,
  'fa-users': fas.faUsers,
  'fa-user-circle': fas.faUserCircle,
  // 通信相关
  'fa-envelope': fas.faEnvelope,
  'fa-envelope-open': fas.faEnvelopeOpen,
  'fa-sms': fas.faSms,
  'fa-comment': fas.faComment,
  'fa-comments': fas.faComments,
  // 通知相关
  'fa-bell': fas.faBell,
  'fa-bell-slash': fas.faBellSlash,
  'fa-notification': fas.faBell,
  // 媒体相关
  'fa-paint-brush': fas.faPaintBrush,
  'fa-palette': fas.faPalette,
  'fa-image': fas.faImage,
  'fa-video': fas.faVideo,
  // 导航相关
  'fa-cubes': fas.faCubes,
  'fa-cube': fas.faCube,
  'fa-gem': fas.faGem,
  'fa-sitemap': fas.faSitemap,
  'fa-bars': fas.faBars,
  'fa-home': fas.faHome,
  'fa-dashboard': fas.faTachometerAlt,
  // 业务相关
  'fa-shopping-cart': fas.faShoppingCart,
  'fa-cart-plus': fas.faCartPlus,
  'fa-wallet': fas.faWallet,
  'fa-money-bill': fas.faMoneyBillWave,
  'fa-credit-card': fas.faCreditCard,
  'fa-building': fas.faBuilding,
  'fa-building-circle-check': fas.faBuildingCircleCheck,
  'fa-spa': fas.faSpa,
  'fa-bolt': fas.faBolt,
  'fa-spider': fas.faSpider,
  'fa-robot': fas.faRobot,
  'fa-microscope': fas.faMicroscope,
  'fa-network-wired': fas.faNetworkWired,
  'fa-hdd': fas.faHdd,
  'fa-archive': fas.faArchive,
  'fa-clock': fas.faClock,
  'fa-calendar': fas.faCalendarAlt,
  'fa-chart-bar': fas.faChartBar,
  'fa-chart-line': fas.faChartLine,
  'fa-chart-pie': fas.faChartPie,
  'fa-flag': fas.faFlag,
  'fa-tag': fas.faTag,
  'fa-tags': fas.faTags,
  'fa-bookmark': fas.faBookmark,
  // 'fa-bookmarks': fas.faBookmarks, // 移除不存在的图标
  'fa-heart': fas.faHeart,
  'fa-star': fas.faStar,
  'fa-star-half': fas.faStarHalfAlt,
  'fa-thumbs-up': fas.faThumbsUp,
  'fa-thumbs-down': fas.faThumbsDown,
  'fa-check': fas.faCheck,
  'fa-times': fas.faTimes,
  'fa-plus': fas.faPlus,
  'fa-minus': fas.faMinus,
  'fa-edit': fas.faEdit,
  'fa-trash': fas.faTrash,
  'fa-copy': fas.faCopy,
  'fa-paste': fas.faPaste,
  'fa-search': fas.faSearch,
  'fa-filter': fas.faFilter,
  'fa-sort': fas.faSort,
  'fa-sort-up': fas.faSortUp,
  'fa-sort-down': fas.faSortDown,
  'fa-download': fas.faDownload,
  'fa-upload': fas.faUpload,
  'fa-share': fas.faShare,
  'fa-link': fas.faLink,
  'fa-external-link': fas.faExternalLinkAlt,
  'fa-refresh': fas.faRefresh,
  'fa-sync': fas.faSync,
  'fa-lock': fas.faLock,
  'fa-unlock': fas.faUnlock,
  'fa-key': fas.faKey,
  'fa-shield-alt': fas.faShieldAlt,
  'fa-user-lock': fas.faUserLock,
  'fa-user-shield': fas.faUserShield,
  // 默认图标
  'default': fas.faCube,
  'fa-cube': fas.faCube,
}

// 根据菜单名称动态选择图标
const getIconForMenu = (menu) => {
  const name = (menu.name || '').toLowerCase()
  const icon = menu.icon || ''
  
  // 优先使用数据库配置的图标
  if (icon && icon !== 'fa-cube' && icon !== 'fa-cubes') {
    // 1. 显式映射表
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
                    {key: "service-nav", icon: <FontAwesomeIcon icon={fas.faCubes}/>, label: "服务导航", popupClassName: "sidepopup", children: this.props.menus.filter(mn => mn.top === 0).map(mn => ({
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
                        icon: <FontAwesomeIcon icon={getIconForMenu(item)}/>,
                        label: <a href={item.redirect_url || item.router}>{item.name}</a>
                    }))
                ]} />
            </div>
        )
    }
}
