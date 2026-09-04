import React, { Component } from "react";
import HttpPost from "../utils/request";
import apis from '../utils/apis'
import './home.css';
import * as UI from 'antd'
import {
    HomeOutlined,
    ThunderboltOutlined,
    AppstoreOutlined,
    BellOutlined,
    NewsmenOutlined,
    FileExcelOutlined,
    DatabaseOutlined,
    RobotOutlined,
    MessageOutlined,
    UserOutlined,
    SettingOutlined,
    ToolOutlined,
    CloudServerOutlined,
    BarChartOutlined,
    ShoppingCartOutlined,
    WalletOutlined,
    BuildOutlined,
    ScanOutlined,
    TeamOutlined,
    SecurityScanOutlined,
    MoneyCollectOutlined,
    EnvironmentOutlined,
    PrinterOutlined,
    GlobalOutlined,
    TranslationOutlined,
    BranchesOutlined,
    DesktopOutlined,
    ClusterOutlined,
    SolutionOutlined,
    ProjectOutlined,
    DeploymentUnitOutlined,
    ControlOutlined,
    SendOutlined,
    MailOutlined,
    PhoneOutlined,
    PictureOutlined,
    VideoCameraOutlined,
    FileTextOutlined,
    FilePdfOutlined,
    FileWordOutlined,
    FilePptOutlined,
    CodeOutlined,
    ApiOutlined,
    BlockOutlined,
    LayoutOutlined,
    OutlineOutlined,
    TableOutlined,
    FormOutlined,
    EditOutlined,
    EyeOutlined,
    DownloadOutlined,
    UploadOutlined,
    ReloadOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    ExclamationCircleOutlined,
    InfoCircleOutlined,
    SmileOutlined,
    FrownOutlined,
    LikeOutlined,
    DislikeOutlined,
    HeartOutlined,
    StarOutlined,
    Bell as BellIcon,
    BookmarkOutlined,
    TagOutlined,
    LabelsOutlined,
    PartitionOutlined,
    AreaChartOutlined,
    PieChartOutlined,
    BarChart as BarChartIcon,
    LineChartOutlined,
    RadarChartOutlined,
    HeatMapOutlined,
    FunnelPlotOutlined,
    GatewayOutlined,
    KeyOutlined,
    LockOutlined,
    UnlockOutlined,
    SafetyOutlined,
    ShieldOutlined,
    VerifiedOutlined,
    AccountBookOutlined,
    ContactsOutlined,
    CustomerServiceOutlined,
    DingdingOutlined,
    WechatOutlined,
    WeiboOutlined,
    TwitterOutlined,
    FacebookOutlined,
    LinkedinOutlined,
    GithubOutlined,
    SlackOutlined,
    DiscordOutlined,
    InstagramOutlined,
    YoutubeOutlined,
    TiktokOutlined,
    CreditCardOutlined,
    ShoppingOutlined,
    TrophyOutlined,
    RiseOutlined,
    FallOutlined,
} from '@ant-design/icons';

const iconMap = {
    'fa-file-excel-o': FileExcelOutlined,
    'fa-file-excel': FileExcelOutlined,
    'fa-file-pdf': FilePdfOutlined,
    'fa-file-word': FileWordOutlined,
    'fa-file-alt': FileTextOutlined,
    'fa-file': FileTextOutlined,
    'fa-database': DatabaseOutlined,
    'fa-server': CloudServerOutlined,
    'fa-cogs': SettingOutlined,
    'fa-cog': SettingOutlined,
    'fa-gears': SettingOutlined,
    'fa-cloud': CloudOutlined,
    'fa-cloud-upload': CloudUploadOutlined,
    'fa-cloud-download': CloudDownloadOutlined,
    'fa-user': UserOutlined,
    'fa-users': TeamOutlined,
    'fa-user-circle': UserOutlined,
    'fa-envelope': MailOutlined,
    'fa-envelope-open': MailOutlined,
    'fa-sms': MessageOutlined,
    'fa-comment': MessageOutlined,
    'fa-comments': MessageOutlined,
    'fa-bell': BellOutlined,
    'fa-bell-slash': BellOutlined,
    'fa-notification': BellOutlined,
    'fa-paint-brush': PaintBrushOutlined,
    'fa-palette': PaletteOutlined,
    'fa-image': PictureOutlined,
    'fa-video': VideoCameraOutlined,
    'fa-cubes': AppstoreOutlined,
    'fa-cube': AppstoreOutlined,
    'fa-gem': GemOutlined,
    'fa-sitemap': BranchesOutlined,
    'fa-bars': MenuOutlined,
    'fa-home': HomeOutlined,
    'fa-dashboard': DashboardOutlined,
    'fa-shopping-cart': ShoppingCartOutlined,
    'fa-cart-plus': ShoppingCartOutlined,
    'fa-wallet': WalletOutlined,
    'fa-money-bill': MoneyCollectOutlined,
    'fa-credit-card': CreditCardOutlined,
    'fa-building': BuildOutlined,
    'fa-building-circle-check': BuildOutlined,
    'fa-spa': SmileOutlined,
    'fa-bolt': ThunderboltOutlined,
    'fa-spider': RobotOutlined,
    'fa-robot': RobotOutlined,
    'fa-microscope': ScanOutlined,
    'fa-network-wired': GatewayOutlined,
    'fa-hdd': DesktopOutlined,
    'fa-archive': ContainerOutlined,
    'fa-clock': ClockCircleOutlined,
    'fa-calendar': CalendarOutlined,
    'fa-chart-bar': BarChartOutlined,
    'fa-chart-line': LineChartOutlined,
    'fa-chart-pie': PieChartOutlined,
    'fa-flag': FlagOutlined,
    'fa-tag': TagOutlined,
    'fa-tags': TagsOutlined,
    'fa-bookmark': BookmarkOutlined,
    'fa-heart': HeartOutlined,
    'fa-star': StarOutlined,
    'fa-thumbs-up': LikeOutlined,
    'fa-thumbs-down': DislikeOutlined,
    'fa-check': CheckOutlined,
    'fa-times': CloseOutlined,
    'fa-plus': PlusOutlined,
    'fa-minus': MinusOutlined,
    'fa-edit': EditOutlined,
    'fa-trash': DeleteOutlined,
    'fa-copy': CopyOutlined,
    'fa-paste': PasteOutlined,
    'fa-search': SearchOutlined,
    'fa-filter': FilterOutlined,
    'fa-sort': SortOutlined,
    'fa-download': DownloadOutlined,
    'fa-upload': UploadOutlined,
    'fa-share': ShareAltOutlined,
    'fa-link': LinkOutlined,
    'fa-external-link': ExternalLinkOutlined,
    'fa-refresh': ReloadOutlined,
    'fa-sync': SyncOutlined,
    'fa-lock': LockOutlined,
    'fa-unlock': UnlockOutlined,
    'fa-key': KeyOutlined,
    'fa-shield-alt': ShieldOutlined,
    'fa-user-lock': LockOutlined,
    'fa-user-shield': ShieldOutlined,
    'default': AppstoreOutlined,
}

const getIcon = (name) => {
    if (!name) return AppstoreOutlined;
    const IconComponent = iconMap[name];
    return IconComponent || AppstoreOutlined;
}

const gradientColors = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    'linear-gradient(135deg, #d299c2 0%, #fef9d7 100%)',
    'linear-gradient(135deg, #89f7fe 0%, #66a6ff 100%)',
]

export default class Home extends Component {
    constructor(props) {
        super(props);
        this.state = {
            staf: {},
            menuList: [],
            news: [],
            notifys: [],
            reportCounts: { template: 0, record: 0 },
            orderStats: { total: 0, pending: 0, completed: 0 },
            financeStats: { totalAmount: 0, pendingAmount: 0 },
            newsCurr: {},
            newsShow: false,
            loading: true
        }
    }

    componentDidMount() {
        this.getUserMenu();
        this.getNews();
        this.getNotify();
        this.getReportCounts();
        this.getOrderStats();
        this.getFinanceStats();
        this.getUserInfo();
    }

    getUserInfo = () => {
        var that = this;
        HttpPost("system/user/info").then(function (res) {
            if (res.data.code === 200 && res.data.data) {
                that.setState({ staf: res.data.data });
            }
        }).catch(() => {});
    }

    getReportCounts() {
        var that = this;
        Promise.all([
            apis.reportTemplateList({ pageNumber: 1, pageSize: 1 }).catch(() => ({ data: { data: { total: 0 } } })),
            apis.reportRecordList({ pageNumber: 1, pageSize: 1 }).catch(() => ({ data: { data: { total: 0 } } }))
        ]).then(function(results) {
            var templateTotal = (results[0].data.data || {}).total || 0;
            var recordTotal = (results[1].data.data || {}).total || 0;
            that.setState({
                reportCounts: { template: templateTotal, record: recordTotal }
            });
        }).catch(() => {});
    }

    getOrderStats() {
        var that = this;
        HttpPost('system/order/list', { pageNumber: 1, pageSize: 1000 }).then(function (resp) {
            if (resp.data.code === 200 && resp.data.data) {
                var orders = resp.data.data.data || [];
                var total = resp.data.data.total || 0;
                var pending = orders.filter(o => o.status === 'pending').length;
                var completed = orders.filter(o => o.status === 'completed').length;
                that.setState({
                    orderStats: { total, pending, completed }
                });
            }
        }).catch(() => {});
    }

    getFinanceStats() {
        var that = this;
        HttpPost('system/transaction/list', { pageNumber: 1, pageSize: 1000 }).then(function (resp) {
            if (resp.data.code === 200 && resp.data.data) {
                var transactions = resp.data.data.data || [];
                var totalAmount = transactions.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
                var pendingAmount = transactions.filter(t => t.status === 'pending').reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
                that.setState({
                    financeStats: { totalAmount, pendingAmount }
                });
            }
        }).catch(() => {});
    }

    getNews() {
        var that = this;
        var api = "https://notify.alaikis.com/api/post/list";
        HttpPost(api, { category: '79,80', num: 5, page: 1 }).then(resp => {
            that.setState({ news: resp.data.result?.data || [] });
        }).catch(() => {
            that.setState({ news: [] });
        });
    }

    getNotify() {
        var that = this;
        var api = "https://notify.alaikis.com/api/post/list";
        HttpPost(api, { category: '78', num: 5, page: 1 }).then(resp => {
            that.setState({ notifys: resp.data.result?.data || [] });
        }).catch(() => {
            that.setState({ notifys: [] });
        });
    }

    getUserMenu = () => {
        var that = this;
        HttpPost("system/user/menu/list").then(function (res) {
            var menus = Array.isArray(res.data.data) ? res.data.data : [];
            that.setState({
                menuList: menus,
                loading: false
            });
        }).catch(() => {
            that.setState({ menuList: [], loading: false });
        });
    }

    sanitizeHtml = (html) => {
        if (!html) return '';
        let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        sanitized = sanitized.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, '');
        sanitized = sanitized.replace(/\s+on\w+\s*=\s*[^\s]*/gi, '');
        return sanitized;
    }

    render() {
        var that = this;
        var menuList = Array.isArray(that.state.menuList) ? that.state.menuList : [];
        var level2Menus = menuList.filter(m => m.level === 2);

        if (that.state.loading) {
            return (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
                    <UI.Spin size="large" />
                </div>
            );
        }

        return (
            <div style={{ padding: '0 8px' }}>
                {/* Hero Banner */}
                <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    borderRadius: '16px',
                    padding: '32px 40px',
                    marginBottom: '24px',
                    color: '#fff',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', background: 'rgba(255,255,255,0.1)', borderRadius: '50%' }} />
                    <div style={{ position: 'absolute', bottom: '-80px', right: '100px', width: '300px', height: '300px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%' }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <h1 style={{ color: '#fff', margin: '0 0 8px', fontSize: '28px', fontWeight: 600 }}>
                            欢迎回来，{that.state.staf?.nickName || '用户'}
                        </h1>
                        <p style={{ opacity: 0.9, margin: '0 0 20px', fontSize: '15px' }}>
                            河图洛书云平台 - 一站式云服务管理控制台
                        </p>
                        <div style={{ display: 'flex', gap: '32px', fontSize: '13px', opacity: 0.85 }}>
                            <span><ThunderboltOutlined style={{ marginRight: 6 }} />{level2Menus.length} 个可用服务</span>
                            <span><ShoppingCartOutlined style={{ marginRight: 6 }} />{that.state.orderStats.total} 笔订单</span>
                            <span><WalletOutlined style={{ marginRight: 6 }} />¥{that.state.financeStats.totalAmount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Finance & Order Stats */}
                <UI.Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
                    <UI.Col span={6}>
                        <div style={{
                            background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                            borderRadius: '12px',
                            padding: '20px',
                            color: '#fff',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: 8 }}>待处理订单</div>
                            <div style={{ fontSize: '32px', fontWeight: 700 }}>{that.state.orderStats.pending}</div>
                            <ShoppingCartOutlined style={{ position: 'absolute', right: '16px', bottom: '16px', fontSize: '40px', opacity: 0.2 }} />
                        </div>
                    </UI.Col>
                    <UI.Col span={6}>
                        <div style={{
                            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                            borderRadius: '12px',
                            padding: '20px',
                            color: '#fff',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: 8 }}>已完成订单</div>
                            <div style={{ fontSize: '32px', fontWeight: 700 }}>{that.state.orderStats.completed}</div>
                            <CheckCircleOutlined style={{ position: 'absolute', right: '16px', bottom: '16px', fontSize: '40px', opacity: 0.2 }} />
                        </div>
                    </UI.Col>
                    <UI.Col span={6}>
                        <div style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            borderRadius: '12px',
                            padding: '20px',
                            color: '#fff',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: 8 }}>交易总额</div>
                            <div style={{ fontSize: '32px', fontWeight: 700 }}>¥{that.state.financeStats.totalAmount.toFixed(2)}</div>
                            <MoneyCollectOutlined style={{ position: 'absolute', right: '16px', bottom: '16px', fontSize: '40px', opacity: 0.2 }} />
                        </div>
                    </UI.Col>
                    <UI.Col span={6}>
                        <div style={{
                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                            borderRadius: '12px',
                            padding: '20px',
                            color: '#fff',
                            position: 'relative',
                            overflow: 'hidden'
                        }}>
                            <div style={{ fontSize: '13px', opacity: 0.9, marginBottom: 8 }}>待处理金额</div>
                            <div style={{ fontSize: '32px', fontWeight: 700 }}>¥{that.state.financeStats.pendingAmount.toFixed(2)}</div>
                            <WalletOutlined style={{ position: 'absolute', right: '16px', bottom: '16px', fontSize: '40px', opacity: 0.2 }} />
                        </div>
                    </UI.Col>
                </UI.Row>

                {/* Quick Actions */}
                <UI.Card
                    title={<span style={{ fontSize: '15px', fontWeight: 600 }}><ThunderboltOutlined style={{ marginRight: 8, color: '#667eea' }} />快捷操作</span>}
                    style={{ marginBottom: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                >
                    <UI.Row gutter={[12, 12]}>
                        {[
                            { href: '/Self/Order/orders', icon: ShoppingCartOutlined, color: '#1677ff', label: '订单管理' },
                            { href: '/Self/Finance/invoice', icon: FileTextOutlined, color: '#52c41a', label: '发票管理' },
                            { href: '/Self/Finance/recharge', icon: WalletOutlined, color: '#fa8c16', label: '充值缴费' },
                            { href: '/report/template/list', icon: FileExcelOutlined, color: '#722ed1', label: '报表模板' },
                            { href: '/Self/corp/info', icon: BuildOutlined, color: '#13c2c2', label: '企业管理' },
                            { href: '/purchase/item', icon: ShoppingOutlined, color: '#eb2f96', label: '采购服务' },
                        ].map((item, idx) => (
                            <UI.Col span={4} key={idx}>
                                <a href={item.href} style={{ textDecoration: 'none' }}>
                                    <div style={{
                                        border: '1px solid #f0f0f0',
                                        borderRadius: '10px',
                                        padding: '16px 12px',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s ease',
                                        background: '#fff'
                                    }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = item.color;
                                            e.currentTarget.style.background = '#f6f8ff';
                                            e.currentTarget.style.transform = 'translateY(-2px)';
                                            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = '#f0f0f0';
                                            e.currentTarget.style.background = '#fff';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                    >
                                        <item.icon style={{ fontSize: '24px', color: item.color, marginBottom: '8px' }} />
                                        <div style={{ fontSize: '12px', color: '#333', fontWeight: 500 }}>{item.label}</div>
                                    </div>
                                </a>
                            </UI.Col>
                        ))}
                    </UI.Row>
                </UI.Card>

                {/* Service Navigation - Flat Layout */}
                <UI.Card
                    title={<span style={{ fontSize: '15px', fontWeight: 600 }}><AppstoreOutlined style={{ marginRight: 8, color: '#667eea' }} />服务导航</span>}
                    style={{ marginBottom: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                >
                    {level2Menus.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '48px 24px', color: '#999' }}>
                            <AppstoreOutlined style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }} />
                            <p style={{ fontSize: '14px', margin: 0 }}>暂无可用服务</p>
                        </div>
                    ) : (
                        <UI.Row gutter={[12, 12]}>
                            {level2Menus.map((child, idx) => {
                                var color = gradientColors[idx % gradientColors.length];
                                return (
                                    <UI.Col span={4} key={child.id}>
                                        <a href={child.redirect_url || child.router} style={{ textDecoration: 'none' }}>
                                            <div style={{
                                                borderRadius: '10px',
                                                padding: '16px 12px',
                                                textAlign: 'center',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease',
                                                background: '#fff',
                                                border: '1px solid #f0f0f0'
                                            }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.borderColor = '#667eea';
                                                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(102,126,234,0.15)';
                                                    e.currentTarget.style.transform = 'translateY(-2px)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.borderColor = '#f0f0f0';
                                                    e.currentTarget.style.boxShadow = 'none';
                                                    e.currentTarget.style.transform = 'translateY(0)';
                                                }}
                                            >
                                                <div style={{
                                                    width: '44px',
                                                    height: '44px',
                                                    borderRadius: '10px',
                                                    background: color,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    margin: '0 auto 8px',
                                                    fontSize: '20px',
                                                    color: '#fff'
                                                }}>
                                                    {React.createElement(getIcon(child.icon))}
                                                </div>
                                                <span style={{ fontSize: '12px', color: '#333', fontWeight: 500, lineHeight: '1.4' }}>
                                                    {child.name}
                                                </span>
                                            </div>
                                        </a>
                                    </UI.Col>
                                );
                            })}
                        </UI.Row>
                    )}
                </UI.Card>

                {/* News & Notifications */}
                <UI.Row gutter={[16, 16]}>
                    <UI.Col span={12}>
                        <UI.Card
                            title={<span style={{ fontSize: '14px' }}><BellOutlined style={{ marginRight: 6, color: '#667eea' }} />通知公告</span>}
                            style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                        >
                            <UI.List
                                dataSource={that.state.notifys}
                                renderItem={(notify) => (
                                    <UI.List.Item
                                        onClick={() => {
                                            that.setState({ newsCurr: notify, newsShow: true });
                                        }}
                                        style={{ cursor: 'pointer', padding: '10px 4px', borderBottom: '1px solid #f0f0f0' }}
                                    >
                                        <UI.List.Item.Meta
                                            title={<span style={{ fontSize: '13px', color: '#333' }}>{notify.title || notify.Title}</span>}
                                            description={<small style={{ fontSize: '11px', color: '#999' }}>{notify.publishAt || notify.PublishAt || ''}</small>}
                                        />
                                    </UI.List.Item>
                                )}
                                locale={{ emptyText: '暂无通知' }}
                            />
                        </UI.Card>
                    </UI.Col>
                    <UI.Col span={12}>
                        <UI.Card
                            title={<span style={{ fontSize: '14px' }}><NewsmenOutlined style={{ marginRight: 6, color: '#667eea' }} />新闻动态</span>}
                            style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
                        >
                            <UI.List
                                dataSource={that.state.news}
                                renderItem={(item) => (
                                    <UI.List.Item
                                        onClick={() => {
                                            that.setState({ newsCurr: item, newsShow: true });
                                        }}
                                        style={{ cursor: 'pointer', padding: '10px 4px', borderBottom: '1px solid #f0f0f0' }}
                                    >
                                        <UI.List.Item.Meta
                                            title={<span style={{ fontSize: '13px', color: '#333' }}>{item.title || item.Title}</span>}
                                            description={<small style={{ fontSize: '11px', color: '#999' }}>{item.publishAt || item.PublishAt || ''}</small>}
                                        />
                                    </UI.List.Item>
                                )}
                                locale={{ emptyText: '暂无新闻' }}
                            />
                        </UI.Card>
                    </UI.Col>
                </UI.Row>

                {/* News Modal */}
                <UI.Modal
                    width={700}
                    footer={null}
                    open={that.state.newsShow}
                    onCancel={() => {
                        that.setState({ newsShow: false });
                    }}
                    destroyOnClose
                >
                    <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>
                        {that.state.newsCurr?.title || that.state.newsCurr?.Title || '新闻详情'}
                    </h2>
                    <UI.Divider style={{ margin: '0 0 16px' }} />
                    <div style={{ fontSize: '14px', lineHeight: 1.8 }}>
                        {that.state.newsCurr?.content ?
                            that.sanitizeHtml(that.state.newsCurr.content) :
                            that.state.newsCurr?.Content ?
                                that.sanitizeHtml(that.state.newsCurr.Content) : ''}
                    </div>
                </UI.Modal>
            </div>
        );
    }
}
