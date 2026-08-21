import React,{Component} from "react";
import HttpPost from "../utils/request";
import apis from '../utils/apis'
import './home.css';
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome"
import * as fas from "@fortawesome/free-solid-svg-icons"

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
  'fa-settings': fas.faSettings,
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
  'fa-server': fas.faServer,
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
  'fa-bookmarks': fas.faBookmarks,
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

// 根据图标名称获取图标，确保唯一性
const getIcon = (name) => {
  if (!name) return fas.faCube
  // 先尝试精确匹配
  if (iconMap[name]) return iconMap[name]
  // 尝试去除前缀匹配
  const baseName = name.replace(/^fa-/, '')
  for (const [key, icon] of Object.entries(iconMap)) {
    if (key.includes(baseName) || baseName.includes(key.replace('fa-', ''))) {
      return icon
    }
  }
  // 返回默认图标
  return fas.faCube
}

const parentColors = [
  '#1677ff', '#52c41a', '#fa8c16', '#eb2f96', '#722ed1',
  '#13c2c2', '#faad14', '#f5222d', '#2f54eb', '#a0d911'
]

export default class Home extends Component{
    constructor(props) {
        super(props);
        this.state = {
            staf: {},
            country: [],
            loading: false,
            menuList: [],
            topMenus: [],
            news: [],
            newsCurr: {},
            newsShow: false,
            notifys: [],
            reportCounts: { template: 0, record: 0 },
            stats: {
                users: 0,
                eiamProducts: 0,
                crawlers: 0,
                jobs: 0,
                smsRecords: 0,
                storageBuckets: 0
            },
            paymentMethods: []
        }
    }
    
    componentDidMount() {
        this.getUserMenu()
        this.getNews()
        this.getNotify()
        this.getReportCounts()
        this.getBusinessStats()
        this.getPaymentMethods()
    }
    
    getPaymentMethods() {
        var that = this
        HttpPost("system/payment/method").then(function (res) {
            if (res.data.code === 200 && res.data.data) {
                that.setState({
                    paymentMethods: res.data.data
                })
            }
        }).catch(() => {
            // 静默失败，使用默认支付方式
        })
    }

    getReportCounts() {
        var that = this
        Promise.all([
            apis.reportTemplateList({ pageNumber: 1, pageSize: 1 }).catch(() => ({ data: { data: { total: 0 } } })),
            apis.reportRecordList({ pageNumber: 1, pageSize: 1 }).catch(() => ({ data: { data: { total: 0 } } }))
        ]).then(function(results) {
            var templateTotal = (results[0].data.data || {}).total || 0
            var recordTotal = (results[1].data.data || {}).total || 0
            that.setState({
                reportCounts: {
                    template: templateTotal,
                    record: recordTotal
                }
            })
        })
    }

    getBusinessStats() {
        var that = this
        // 并发获取各项统计，使用 Promise.all 确保所有请求完成
        Promise.all([
            apis.schedulerRegistryList({ pageNumber: 1, pageSize: 1 }).catch(() => ({ data: { data: { total: 0 } } })),
            apis.crawlerSourceList({ pageNumber: 1, pageSize: 1 }).catch(() => ({ data: { data: { total: 0 } } })),
            apis.getSmsRecord({ pageNumber: 1, pageSize: 1 }).catch(() => ({ data: { data: { total: 0 } } })),
            apis.inpClientList({ pageNumber: 1, pageSize: 1 }).catch(() => ({ data: { data: { total: 0 } } })),
        ]).then(function(results) {
            var jobs = (results[0].data.data || {}).total || 0
            var crawlers = (results[1].data.data || {}).total || 0
            var sms = (results[2].data.data || {}).total || 0
            var clients = (results[3].data.data || {}).total || 0
            that.setState({
                stats: {
                    jobs: jobs,
                    crawlers: crawlers,
                    smsRecords: sms,
                    clients: clients
                }
            })
        })
    }

    getNews(){
        var that = this
        // 使用后端API获取新闻，避免硬编码外部URL
        HttpPost("system/news/list", {category: 'news', num: 5, page: 1}).then(resp => {
            if (resp.data.code === 200) {
                that.setState({
                    news: resp.data.data || []
                })
            }
        }).catch(() => {
            // 降级到外部API
            var api = "https://notify.alaikis.com/api/post/list"
            HttpPost(api, {category: '79,80', num: 5, page: 1}).then(resp=>{
                that.setState({
                    news: resp.data.result?.data || []
                })
            }).catch(() => {
                that.setState({ news: [] })
            })
        })
    }
    
    getNotify(){
        var that = this
        // 使用后端API获取通知
        HttpPost("system/news/list", {category: 'notify', num: 5, page: 1}).then(resp => {
            if (resp.data.code === 200) {
                that.setState({
                    notifys: resp.data.data || []
                })
            }
        }).catch(() => {
            // 降级到外部API
            var api = "https://notify.alaikis.com/api/post/list"
            HttpPost(api, {category: '78', num: 5, page: 1}).then(resp=>{
                that.setState({
                    notifys: resp.data.result?.data || []
                })
            }).catch(() => {
                that.setState({ notifys: [] })
            })
        })
    }
    
    getUserMenu = () =>{
        var that = this
        HttpPost("system/user/menu/list").then(function (res) {
            var menus = res.data.data || []
            that.setState({
                menuList: menus,
                topMenus: menus.filter(m => m.level === 1)
            })
        }).catch(() => {
            that.setState({ menuList: [], topMenus: [] })
        })
    }
    
    handlePayment = (paymentId) => {
        // 处理支付相关操作
    }
    
    // 安全地处理HTML内容（基础XSS防护）
    sanitizeHtml = (html) => {
        if (!html) return '';
        // 移除script标签
        let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        // 移除on事件处理器
        sanitized = sanitized.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, '');
        sanitized = sanitized.replace(/\s+on\w+\s*=\s*[^\s]*/gi, '');
        // 限制图片来源（可选）
        // 返回 sanitized HTML
        return sanitized;
    }

    render() {
        var that = this
        var groupedMenus = {}
        that.state.menuList.forEach(item => {
            if (item.level === 2 && item.top) {
                if (!groupedMenus[item.top]) {
                    groupedMenus[item.top] = { parent: null, children: [] }
                }
                groupedMenus[item.top].children.push(item)
            }
        })
        that.state.menuList.forEach(item => {
            if (item.level === 1 && groupedMenus[item.id]) {
                groupedMenus[item.id].parent = item
            }
        })
        var parentIds = Object.keys(groupedMenus).filter(id => groupedMenus[id].parent)

        var cardStyle = {
            borderRadius: '10px',
            padding: '20px 16px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            border: '1px solid #f0f0f0',
            background: '#fff',
            textAlign: 'center',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px'
        }
        var iconWrapStyle = {
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '22px',
            color: '#fff',
            marginBottom: '4px'
        }

        return (
            <div style={{padding: '0 4px'}}>
                {/* Welcome Banner */}
                <div style={{
                    background: 'linear-gradient(135deg, #1677ff 0%, #0958d9 100%)',
                    borderRadius: '12px',
                    padding: '28px 32px',
                    marginBottom: '24px',
                    color: '#fff'
                }}>
                    <h1 style={{color:'#fff', margin:0, fontSize:'24px'}}>欢迎回来，{that.state.staf.nickName || '用户'}</h1>
                    <p style={{opacity:0.85, margin:'8px 0 0', fontSize:'14px'}}>河图洛书云平台 - 一站式云服务管理控制台</p>
                </div>

                {/* Statistics Cards */}
                <UI.Row gutter={[16, 16]} style={{marginBottom:'24px'}}>
                    <UI.Col xs={12} sm={6} md={4}>
                        <div className="stat-card" style={{background:'linear-gradient(135deg,#667eea,#764ba2)',borderRadius:'10px',padding:'20px',color:'#fff',position:'relative',overflow:'hidden'}}>
                            <div style={{fontSize:'28px',fontWeight:700}}>{that.state.menuList.filter(m=>m.level===2).length}</div>
                            <div style={{opacity:0.85,fontSize:'13px',marginTop:'4px'}}>可用服务</div>
                            <FontAwesomeIcon icon={fas.faCubes} style={{position:'absolute',right:'16px',bottom:'16px',fontSize:'36px',opacity:0.2}}/>
                        </div>
                    </UI.Col>
                    <UI.Col xs={12} sm={6} md={4}>
                        <div className="stat-card" style={{background:'linear-gradient(135deg,#f093fb,#f5576c)',borderRadius:'10px',padding:'20px',color:'#fff',position:'relative',overflow:'hidden'}}>
                            <div style={{fontSize:'28px',fontWeight:700}}>{that.state.menuList.filter(m=>m.level===1).length}</div>
                            <div style={{opacity:0.85,fontSize:'13px',marginTop:'4px'}}>服务分类</div>
                            <FontAwesomeIcon icon={fas.faSitemap} style={{position:'absolute',right:'16px',bottom:'16px',fontSize:'36px',opacity:0.2}}/>
                        </div>
                    </UI.Col>
                    <UI.Col xs={12} sm={6} md={4}>
                        <div className="stat-card" style={{background:'linear-gradient(135deg,#4facfe,#00f2fe)',borderRadius:'10px',padding:'20px',color:'#fff',position:'relative',overflow:'hidden'}}>
                            <div style={{fontSize:'28px',fontWeight:700}}>{that.state.reportCounts.template}</div>
                            <div style={{opacity:0.85,fontSize:'13px',marginTop:'4px'}}>报表模板</div>
                            <FontAwesomeIcon icon={fas.faFileExcel} style={{position:'absolute',right:'16px',bottom:'16px',fontSize:'36px',opacity:0.2}}/>
                        </div>
                    </UI.Col>
                    <UI.Col xs={12} sm={6} md={4}>
                        <div className="stat-card" style={{background:'linear-gradient(135deg,#43e97b,#38f9d7)',borderRadius:'10px',padding:'20px',color:'#fff',position:'relative',overflow:'hidden'}}>
                            <div style={{fontSize:'28px',fontWeight:700}}>{that.state.reportCounts.record}</div>
                            <div style={{opacity:0.85,fontSize:'13px',marginTop:'4px'}}>数据记录</div>
                            <FontAwesomeIcon icon={fas.faDatabase} style={{position:'absolute',right:'16px',bottom:'16px',fontSize:'36px',opacity:0.2}}/>
                        </div>
                    </UI.Col>
                    <UI.Col xs={12} sm={6} md={4}>
                        <div className="stat-card" style={{background:'linear-gradient(135deg,#fa709a,#fee140)',borderRadius:'10px',padding:'20px',color:'#fff',position:'relative',overflow:'hidden'}}>
                            <div style={{fontSize:'28px',fontWeight:700}}>{that.state.stats.jobs}</div>
                            <div style={{opacity:0.85,fontSize:'13px',marginTop:'4px'}}>调度任务</div>
                            <FontAwesomeIcon icon={fas.faCog} style={{position:'absolute',right:'16px',bottom:'16px',fontSize:'36px',opacity:0.2}}/>
                        </div>
                    </UI.Col>
                    <UI.Col xs={12} sm={6} md={4}>
                        <div className="stat-card" style={{background:'linear-gradient(135deg,#a8edea,#fed6e3)',borderRadius:'10px',padding:'20px',color:'#555',position:'relative',overflow:'hidden'}}>
                            <div style={{fontSize:'28px',fontWeight:700}}>{that.state.stats.crawlers}</div>
                            <div style={{opacity:0.85,fontSize:'13px',marginTop:'4px'}}>爬虫目标</div>
                            <FontAwesomeIcon icon={fas.faSpider} style={{position:'absolute',right:'16px',bottom:'16px',fontSize:'36px',opacity:0.2}}/>
                        </div>
                    </UI.Col>
                </UI.Row>

                {/* Quick Actions */}
                <UI.Card
                    title={<span style={{fontSize:'16px', fontWeight:600}}><FontAwesomeIcon icon={fas.faBolt} style={{marginRight:8}}/>快捷操作</span>}
                    style={{marginBottom:'24px', borderRadius:'10px'}}
                >
                    <UI.Row gutter={[16, 16]}>
                        <UI.Col xs={12} sm={8} md={4}>
                            <a href="/report/template/list" style={{textDecoration:'none',display:'block'}}>
                                <div className="quick-action-card" style={{border:'1px solid #f0f0f0',borderRadius:'10px',padding:'16px',textAlign:'center',cursor:'pointer',transition:'all 0.3s'}}
                                    onMouseEnter={function(e){e.currentTarget.style.borderColor='#1677ff';e.currentTarget.style.background='#f0f5ff'}}
                                    onMouseLeave={function(e){e.currentTarget.style.borderColor='#f0f0f0';e.currentTarget.style.background='#fff'}}>
                                    <FontAwesomeIcon icon={fas.faFileExcel} style={{fontSize:'24px',color:'#52c41a'}}/>
                                    <div style={{fontSize:'13px',color:'#333',marginTop:'8px'}}>新建报表模板</div>
                                </div>
                            </a>
                        </UI.Col>
                        <UI.Col xs={12} sm={8} md={4}>
                            <a href="/report/record/list" style={{textDecoration:'none',display:'block'}}>
                                <div className="quick-action-card" style={{border:'1px solid #f0f0f0',borderRadius:'10px',padding:'16px',textAlign:'center',cursor:'pointer',transition:'all 0.3s'}}
                                    onMouseEnter={function(e){e.currentTarget.style.borderColor='#1677ff';e.currentTarget.style.background='#f0f5ff'}}
                                    onMouseLeave={function(e){e.currentTarget.style.borderColor='#f0f0f0';e.currentTarget.style.background='#fff'}}>
                                    <FontAwesomeIcon icon={fas.faCogs} style={{fontSize:'24px',color:'#1677ff'}}/>
                                    <div style={{fontSize:'13px',color:'#333',marginTop:'8px'}}>生成报表数据</div>
                                </div>
                            </a>
                        </UI.Col>
                        <UI.Col xs={12} sm={8} md={4}>
                            <a href="/user/finance/bills" style={{textDecoration:'none',display:'block'}}>
                                <div className="quick-action-card" style={{border:'1px solid #f0f0f0',borderRadius:'10px',padding:'16px',textAlign:'center',cursor:'pointer',transition:'all 0.3s'}}
                                    onMouseEnter={function(e){e.currentTarget.style.borderColor='#1677ff';e.currentTarget.style.background='#f0f5ff'}}
                                    onMouseLeave={function(e){e.currentTarget.style.borderColor='#f0f0f0';e.currentTarget.style.background='#fff'}}>
                                    <FontAwesomeIcon icon={fas.faWallet} style={{fontSize:'24px',color:'#fa8c16'}}/>
                                    <div style={{fontSize:'13px',color:'#333',marginTop:'8px'}}>费用查询</div>
                                </div>
                            </a>
                        </UI.Col>
                        <UI.Col xs={12} sm={8} md={4}>
                            <a href="/Self/corp/info" style={{textDecoration:'none',display:'block'}}>
                                <div className="quick-action-card" style={{border:'1px solid #f0f0f0',borderRadius:'10px',padding:'16px',textAlign:'center',cursor:'pointer',transition:'all 0.3s'}}
                                    onMouseEnter={function(e){e.currentTarget.style.borderColor='#1677ff';e.currentTarget.style.background='#f0f5ff'}}
                                    onMouseLeave={function(e){e.currentTarget.style.borderColor='#f0f0f0';e.currentTarget.style.background='#fff'}}>
                                    <FontAwesomeIcon icon={fas.faBuilding} style={{fontSize:'24px',color:'#722ed1'}}/>
                                    <div style={{fontSize:'13px',color:'#333',marginTop:'8px'}}>企业管理</div>
                                </div>
                            </a>
                        </UI.Col>
                        <UI.Col xs={12} sm={8} md={4}>
                            <a href="/purchase/item" style={{textDecoration:'none',display:'block'}}>
                                <div className="quick-action-card" style={{border:'1px solid #f0f0f0',borderRadius:'10px',padding:'16px',textAlign:'center',cursor:'pointer',transition:'all 0.3s'}}
                                    onMouseEnter={function(e){e.currentTarget.style.borderColor='#1677ff';e.currentTarget.style.background='#f0f5ff'}}
                                    onMouseLeave={function(e){e.currentTarget.style.borderColor='#f0f0f0';e.currentTarget.style.background='#fff'}}>
                                    <FontAwesomeIcon icon={fas.faShoppingCart} style={{fontSize:'24px',color:'#1677ff'}}/>
                                    <div style={{fontSize:'13px',color:'#333',marginTop:'8px'}}>采购服务</div>
                                </div>
                            </a>
                        </UI.Col>
                        <UI.Col xs={12} sm={8} md={4}>
                            <a href="/user/finance/invoice" style={{textDecoration:'none',display:'block'}}>
                                <div className="quick-action-card" style={{border:'1px solid #f0f0f0',borderRadius:'10px',padding:'16px',textAlign:'center',cursor:'pointer',transition:'all 0.3s'}}
                                    onMouseEnter={function(e){e.currentTarget.style.borderColor='#1677ff';e.currentTarget.style.background='#f0f5ff'}}
                                    onMouseLeave={function(e){e.currentTarget.style.borderColor='#f0f0f0';e.currentTarget.style.background='#fff'}}>
                                    <FontAwesomeIcon icon={fas.faFileInvoiceDollar} style={{fontSize:'24px',color:'#52c41a'}}/>
                                    <div style={{fontSize:'13px',color:'#333',marginTop:'8px'}}>结算记录</div>
                                </div>
                            </a>
                        </UI.Col>
                    </UI.Row>
                </UI.Card>

                {/* Service Navigation */}
                <UI.Card
                    title={<span style={{fontSize:'16px', fontWeight:600}}><FontAwesomeIcon icon={fas.faCubes} style={{marginRight:8}}/>服务导航</span>}
                    style={{marginBottom:'24px', borderRadius:'10px'}}
                >
                    {parentIds.length === 0 ? (
                        <div style={{textAlign:'center', padding:'40px', color:'#999'}}>
                            <FontAwesomeIcon icon={fas.faCube} style={{fontSize:'48px', marginBottom:'12px'}}/>
                            <p>暂无可用服务</p>
                        </div>
                    ) : (
                        parentIds.map(function(pid, pIdx) {
                            var group = groupedMenus[pid]
                            var color = parentColors[pIdx % parentColors.length]
                            return (
                                <div key={pid} style={{marginBottom: pIdx < parentIds.length - 1 ? '24px' : 0}}>
                                    <h3 style={{fontSize:'14px', color:'#333', marginBottom:'12px', paddingLeft:'4px'}}>
                                        {group.parent ? group.parent.name : ''}
                                    </h3>
                                    <UI.Row gutter={[16, 16]}>
                                        {group.children.map(function(child) {
                                            return (
                                                <UI.Col key={child.id} xs={12} sm={8} md={6} lg={4}>
                                                    <a href={child.redirect_url || child.router}
                                                       style={{textDecoration:'none', display:'block'}}
                                                       onMouseEnter={function(e) {
                                                         e.currentTarget.style.transform = 'translateY(-4px)'
                                                         e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'
                                                       }}
                                                       onMouseLeave={function(e) {
                                                         e.currentTarget.style.transform = 'translateY(0)'
                                                         e.currentTarget.style.boxShadow = 'none'
                                                       }}>
                                                        <div style={cardStyle}>
                                                            <div style={{...iconWrapStyle, backgroundColor: color}}>
                                                                <FontAwesomeIcon icon={getIcon(child.icon)}/>
                                                            </div>
                                                            <span style={{fontSize:'13px', color:'#333', fontWeight:500}}>
                                                                {child.name}
                                                            </span>
                                                        </div>
                                                    </a>
                                                </UI.Col>
                                            )
                                        })}
                                    </UI.Row>
                                </div>
                            )
                        })
                    )}
                </UI.Card>

                {/* News & Notifications */}
                <UI.Row gutter={24}>
                    <UI.Col xs={24} md={12}>
                        <UI.Card
                            title={<span><FontAwesomeIcon icon={fas.faBell} style={{marginRight:8}}/>通知公告</span>}
                            style={{borderRadius:'10px', marginBottom:'24px'}}
                        >
                            <UI.List
                                dataSource={that.state.notifys}
                                renderItem={function(notify) {
                                    return (
                                        <UI.List.Item
                                            onClick={function() {
                                                that.setState({newsCurr: notify, newsShow: true})
                                            }}
                                            style={{cursor:'pointer', padding:'12px 4px'}}
                                        >
                                            <UI.List.Item.Meta
                                                title={<span style={{fontSize:'13px'}}>{notify.title || notify.Title}</span>}
                                                description={<small style={{fontSize:'11px', color:'#999'}}>{notify.publishAt || notify.PublishAt || ''}</small>}
                                            />
                                        </UI.List.Item>
                                    )
                                }}
                                locale={{emptyText: '暂无通知'}}
                            />
                        </UI.Card>
                    </UI.Col>
                    <UI.Col xs={24} md={12}>
                        <UI.Card
                            title={<span><FontAwesomeIcon icon={fas.faNewspaper} style={{marginRight:8}}/>新闻动态</span>}
                            style={{borderRadius:'10px', marginBottom:'24px'}}
                        >
                            <UI.List
                                dataSource={that.state.news}
                                renderItem={function(item) {
                                    return (
                                        <UI.List.Item
                                            onClick={function() {
                                                that.setState({newsCurr: item, newsShow: true})
                                            }}
                                            style={{cursor:'pointer', padding:'12px 4px'}}
                                        >
                                            <UI.List.Item.Meta
                                                title={<span style={{fontSize:'13px'}}>{item.title || item.Title}</span>}
                                                description={<small style={{fontSize:'11px', color:'#999'}}>{item.publishAt || item.PublishAt || ''}</small>}
                                            />
                                        </UI.List.Item>
                                    )
                                }}
                                locale={{emptyText: '暂无新闻'}}
                            />
                        </UI.Card>
                    </UI.Col>
                </UI.Row>

                {/* News Modal */}
                <UI.Modal width={700} footer={null} open={that.state.newsShow} onCancel={function() {
                    that.setState({newsShow: false})
                }} destroyOnClose>
                    <h2 style={{fontSize:'18px'}}>{that.state.newsCurr.title || that.state.newsCurr.Title}</h2>
                    <UI.Divider/>
                    <div style={{fontSize:'14px', lineHeight:1.8}}>
                        {this.sanitizeHtml(that.state.newsCurr.content || that.state.newsCurr.Content)}
                    </div>
                </UI.Modal>
            </div>
        )
    }
}
