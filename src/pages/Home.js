import React, { Component } from "react";
import HttpPost, { BaseUrl } from "../utils/request";
import apis from '../utils/apis'
import './home.css';
import * as UI from 'antd'
import {
    ThunderboltOutlined,
    AppstoreOutlined,
    BellOutlined,
    FileExcelOutlined,
    DatabaseOutlined,
    RobotOutlined,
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
    CheckCircleOutlined,
    ClockCircleOutlined,
    SearchOutlined,
    FileTextOutlined,
    ReadOutlined,
    HomeOutlined,
    CloudOutlined,
    CloudUploadOutlined,
    CloudDownloadOutlined,
    CrownOutlined,
    MenuOutlined,
    DashboardOutlined,
    FormatPainterOutlined,
    BgColorsOutlined,
    PictureOutlined,
    VideoCameraOutlined,
    GatewayOutlined,
    DesktopOutlined,
    ContainerOutlined,
    CalendarOutlined,
    LineChartOutlined,
    PieChartOutlined,
    RadarChartOutlined,
    HeatMapOutlined,
    FunnelPlotOutlined,
    KeyOutlined,
    LockOutlined,
    FlagOutlined,
    TagsOutlined,
    HeartOutlined,
    StarOutlined,
    LikeOutlined,
    DislikeOutlined,
    CopyOutlined,
    ReloadOutlined,
    SyncOutlined,
    ShareAltOutlined,
    LinkOutlined,
    PlusOutlined,
    MinusOutlined,
    EditOutlined,
    DeleteOutlined,
    FilterOutlined,
    UnorderedListOutlined,
    DownloadOutlined,
    QuestionCircleOutlined,
    EyeOutlined,
    ExportOutlined,
    BranchesOutlined,
    CloseCircleOutlined,
    CreditCardOutlined,
    FilePdfOutlined,
    FileWordOutlined,
    MailOutlined,
    MessageOutlined,
    SmileOutlined,
    UploadOutlined,
    SafetyOutlined,
    UnlockOutlined,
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
    'fa-paint-brush': FormatPainterOutlined,
    'fa-palette': BgColorsOutlined,
    'fa-image': PictureOutlined,
    'fa-video': VideoCameraOutlined,
    'fa-cubes': AppstoreOutlined,
    'fa-cube': AppstoreOutlined,
    'fa-gem': CrownOutlined,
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
    'fa-tags': TagsOutlined,
    'fa-heart': HeartOutlined,
    'fa-star': StarOutlined,
    'fa-thumbs-up': LikeOutlined,
    'fa-thumbs-down': DislikeOutlined,
    'fa-check': CheckCircleOutlined,
    'fa-times': CloseCircleOutlined,
    'fa-plus': PlusOutlined,
    'fa-minus': MinusOutlined,
    'fa-edit': EditOutlined,
    'fa-trash': DeleteOutlined,
    'fa-copy': CopyOutlined,
    'fa-paste': CopyOutlined,
    'fa-search': SearchOutlined,
    'fa-filter': FilterOutlined,
    'fa-sort': UnorderedListOutlined,
    'fa-download': DownloadOutlined,
    'fa-upload': UploadOutlined,
    'fa-share': ShareAltOutlined,
    'fa-link': LinkOutlined,
    'fa-external-link': ExportOutlined,
    'fa-refresh': ReloadOutlined,
    'fa-sync': SyncOutlined,
    'fa-lock': LockOutlined,
    'fa-unlock': UnlockOutlined,
    'fa-key': KeyOutlined,
    'fa-shield-alt': SafetyOutlined,
    'fa-user-lock': LockOutlined,
    'fa-user-shield': SecurityScanOutlined,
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

const cardStyle = {
    borderRadius: '10px',
    border: '1px solid #f0f0f0',
    boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
}

const primaryMetricIconStyle = (color) => ({
    width: 40,
    height: 40,
    borderRadius: '10px',
    background: `${color}12`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    flexShrink: 0
})

const secondaryMetricIconStyle = (color) => ({
    width: 32,
    height: 32,
    borderRadius: '8px',
    background: `${color}12`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    flexShrink: 0
})

export default class Home extends Component {
    constructor(props) {
        super(props);
        this.state = {
            staf: {},
            menuList: [],
            news: [],
            notifys: [],
            orderStats: { total: 0, pending: 0, completed: 0 },
            financeStats: { totalAmount: 0, pendingAmount: 0 },
            recentOrders: [],
            loading: true,
            newsShow: false,
            newsCurr: {},
            quotaUsage: [],       // 配额用量数据（/quota/usage，T6.1）
            quotaState: 'loading', // 配额加载状态：loading / ok / fail
            balanceInfo: null,     // 余额 + 单价概览（/billing/balance，T6.1）
            balanceState: 'loading', // 余额加载状态：loading / ok / fail
        }
    }

    componentDidMount() {
        this.getUserMenu();
        this.getNews();
        this.getNotify();
        this.getOrderStats();
        this.getFinanceStats();
        this.getUserInfo();
        this.getRecentOrders();
        this.getDashboardOverview();
    }

    getUserInfo = () => {
        var that = this;
        HttpPost("system/user/current").then(function (res) {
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
            if (resp.data.code === 200 && resp.data.data && resp.data.data.data) {
                var orders = resp.data.data.data || [];
                var total = resp.data.data.total || 0;
                var pending = orders.filter(o => !o.fulfill).length;
                var completed = orders.filter(o => o.fulfill).length;
                that.setState({
                    orderStats: { total, pending, completed }
                });
            }
        }).catch(() => {});
    }

    getFinanceStats() {
        var that = this;
        HttpPost('system/transaction/list', { pageNumber: 1, pageSize: 1000 }).then(function (resp) {
            if (resp.data.code === 200 && resp.data.data && resp.data.data.data) {
                var transactions = resp.data.data.data || [];
                var totalAmount = transactions.reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
                var pendingAmount = transactions.filter(t => !t.effected).reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);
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

    getRecentOrders() {
        var that = this;
        HttpPost('system/order/list', { pageNumber: 1, pageSize: 10 }).then(function (resp) {
            if (resp.data.code === 200 && resp.data.data && resp.data.data.data) {
                that.setState({
                    recentOrders: resp.data.data.data || []
                });
            }
        }).catch(() => {
            that.setState({ recentOrders: [] });
        });
    }

    // 加载工作台用量概览（配额用量 + 余额，组合接口 getDashboardOverview，T6.1）
    getDashboardOverview() {
        var that = this;
        apis.getDashboardOverview().then(function (result) {
            var quota = Array.isArray(result.quota) ? result.quota : null;
            var balance = result.balance;
            that.setState({
                quotaUsage: quota || [],
                quotaState: quota ? 'ok' : 'fail',
                balanceInfo: balance,
                balanceState: balance ? 'ok' : 'fail'
            });
        }).catch(function () {
            // 组合接口内部 allSettled 理论上不 reject，此处兜底保证失败不阻塞首页其余内容
            that.setState({ quotaState: 'fail', balanceState: 'fail' });
        });
    }

    // 配额资源展示元信息（中文名 / 单位）
    resourceMetaFor(resource) {
        var map = {
            sms: { label: '短信', unit: '条' },
            email: { label: '邮件', unit: '封' },
            storage: { label: '存储', unit: 'MB' },
            api_call: { label: 'API 调用', unit: '次' },
        };
        return map[resource] || { label: resource, unit: '' };
    }

    // 配额占用百分比（不限量返回 0；超过 100 截断为 100）
    quotaPercent(item) {
        if (!item || item.unlimited || !item.limit) {
            return 0;
        }
        var pct = Math.round((item.used / item.limit) * 100);
        return pct > 100 ? 100 : pct;
    }

    // 用量概览区域：配额占用环形进度 + 账户余额/单价概览（失败降级不阻塞首页）
    renderUsageOverview() {
        var that = this;
        var quotaColors = {
            sms: '#667eea',
            email: '#fa8c16',
            storage: '#52c41a',
            api_call: '#722ed1',
        };
        var balance = that.state.balanceInfo || {};
        var billed = (Array.isArray(balance.resources) ? balance.resources : []).filter(function (r) {
            return r.billed;
        });
        var failContent = function (tip) {
            return (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', padding: '18px 0', color: '#8c8c8c', fontSize: 13 }}>
                    <span style={{ marginBottom: 8 }}>{tip}</span>
                    <UI.Button type="link" size="small" style={{ fontSize: 12 }} onClick={() => { that.getDashboardOverview(); }}>
                        <ReloadOutlined style={{ marginRight: 4 }} />重新加载
                    </UI.Button>
                </div>
            );
        };
        return (
            <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12, padding: '0 4px' }}>
                    <LineChartOutlined style={{ fontSize: 15, color: '#667eea', marginRight: 6 }} />
                    <span style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a' }}>用量概览</span>
                </div>
                <UI.Row gutter={[12, 12]} align="stretch">
                    {/* 账户余额 + 单价概览 */}
                    <UI.Col span={6}>
                        <UI.Card
                            title={<span style={{ fontSize: 14, fontWeight: 600 }}><WalletOutlined style={{ marginRight: 6, color: '#fa8c16' }} />账户余额</span>}
                            style={{ ...cardStyle, height: '100%' }}
                            styles={{ body: { padding: '16px' } }}
                        >
                            {that.state.balanceState === 'loading' ? (
                                <UI.Skeleton active paragraph={{ rows: 3 }} />
                            ) : that.state.balanceState === 'fail' ? (
                                failContent('余额加载失败')
                            ) : (
                                <div>
                                    <div style={{ fontSize: 13, color: '#8c8c8c' }}>当前余额（元）</div>
                                    <div style={{ fontSize: 30, fontWeight: 600, color: '#1a1a1a', lineHeight: 1.2, margin: '6px 0 10px' }}>
                                        ¥{Number(balance.balance || 0).toFixed(2)}
                                    </div>
                                    <a href="/user/finance/recharge" style={{ fontSize: 13, color: '#1677ff' }}>
                                        去充值 <ExportOutlined style={{ fontSize: 11 }} />
                                    </a>
                                    <UI.Divider style={{ margin: '12px 0' }} />
                                    <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 6 }}>单价概览</div>
                                    {billed.length > 0 ? billed.map(function (r) {
                                        var meta = that.resourceMetaFor(r.resource);
                                        return (
                                            <div key={r.resource} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '3px 0', color: '#595959' }}>
                                                <span>{meta.label}</span>
                                                <span style={{ fontFamily: 'monospace' }}>¥{Number(r.unitPrice).toFixed(4)}/{meta.unit}</span>
                                            </div>
                                        );
                                    }) : (
                                        <div style={{ fontSize: 12, color: '#bfbfbf' }}>暂未配置计费单价</div>
                                    )}
                                </div>
                            )}
                        </UI.Card>
                    </UI.Col>

                    {/* 配额占用（环形进度） */}
                    <UI.Col span={18}>
                        <UI.Card
                            title={<span style={{ fontSize: 14, fontWeight: 600 }}><PieChartOutlined style={{ marginRight: 6, color: '#667eea' }} />配额占用</span>}
                            style={{ ...cardStyle, height: '100%' }}
                            styles={{ body: { padding: '16px 12px' } }}
                        >
                            {that.state.quotaState === 'loading' ? (
                                <UI.Skeleton active paragraph={{ rows: 3 }} />
                            ) : that.state.quotaState === 'fail' ? (
                                failContent('配额加载失败')
                            ) : that.state.quotaUsage.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '20px', color: '#8c8c8c', fontSize: 13 }}>暂无配额数据</div>
                            ) : (
                                <UI.Row gutter={[8, 8]}>
                                    {that.state.quotaUsage.map(function (item) {
                                        var meta = that.resourceMetaFor(item.resource);
                                        var pct = that.quotaPercent(item);
                                        var color = quotaColors[item.resource] || '#8c8c8c';
                                        return (
                                            <UI.Col span={6} key={item.resource}>
                                                <div style={{ textAlign: 'center' }}>
                                                    <UI.Progress
                                                        type="dashboard"
                                                        percent={item.unlimited ? 100 : pct}
                                                        size={84}
                                                        strokeColor={item.unlimited ? '#d9d9d9' : color}
                                                        format={() => (item.unlimited ? '∞' : pct + '%')}
                                                    />
                                                    <div style={{ fontSize: 12, color: '#333', fontWeight: 500, marginTop: 4 }}>{meta.label}</div>
                                                    <div style={{ fontSize: 11, color: '#8c8c8c' }}>
                                                        {item.unlimited ? '不限量' : '已用 ' + item.used + ' / ' + item.limit + ' ' + meta.unit}
                                                    </div>
                                                </div>
                                            </UI.Col>
                                        );
                                    })}
                                </UI.Row>
                            )}
                        </UI.Card>
                    </UI.Col>
                </UI.Row>
            </div>
        );
    }

    sanitizeHtml = (html) => {
        if (!html) return '';
        let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        sanitized = sanitized.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, '');
        sanitized = sanitized.replace(/\s+on\w+\s*=\s*[^\s]*/gi, '');
        return sanitized;
    }

    renderServiceGroups() {
        var that = this;
        var menuList = Array.isArray(that.state.menuList) ? that.state.menuList : [];
        var parentMenus = menuList.filter(m => m.level === 1);
        var level2Menus = menuList.filter(m => m.level === 2);

        var groupMap = {};
        parentMenus.forEach(p => {
            groupMap[p.id] = p;
        });

        var groupedServices = {};
        var ungrouped = [];
        level2Menus.forEach(child => {
            var gid = child.group || 0;
            if (gid && groupMap[gid]) {
                if (!groupedServices[gid]) {
                    groupedServices[gid] = {
                        parent: groupMap[gid],
                        children: []
                    };
                }
                groupedServices[gid].children.push(child);
            } else {
                ungrouped.push(child);
            }
        });

        var groups = Object.values(groupedServices);
        if (ungrouped.length > 0) {
            groups.push({
                parent: { id: 0, name: '其他服务', icon: 'fa-cubes' },
                children: ungrouped
            });
        }

        if (groups.length === 0) {
            return (
                <div style={{ textAlign: 'center', padding: '48px 24px', color: '#999' }}>
                    <AppstoreOutlined style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }} />
                    <p style={{ fontSize: '14px', margin: 0 }}>暂无可用服务</p>
                </div>
            );
        }

        return groups.map(group => {
            var GroupIcon = getIcon(group.parent.icon);
            return (
                <div key={group.parent.id} style={{ marginBottom: 16 }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginBottom: 8,
                        paddingBottom: 6,
                        borderBottom: '1px solid #f5f5f5'
                    }}>
                        <GroupIcon style={{ fontSize: 14, color: '#667eea', marginRight: 6 }} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a' }}>{group.parent.name}</span>
                        <span style={{ fontSize: 11, color: '#8c8c8c', marginLeft: 6 }}>{group.children.length} 个服务</span>
                    </div>
                    <UI.Row gutter={[8, 8]}>
                        {group.children.map((child, idx) => {
                            var color = gradientColors[idx % gradientColors.length];
                            return (
                                <UI.Col span={6} key={child.id}>
                                    <a href={child.redirect_url || child.router} style={{ textDecoration: 'none' }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            padding: '8px 10px',
                                            borderRadius: '6px',
                                            background: '#fff',
                                            border: '1px solid #f0f0f0',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s ease',
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = '#667eea';
                                            e.currentTarget.style.background = '#f6f8ff';
                                            e.currentTarget.style.transform = 'translateY(-1px)';
                                            e.currentTarget.style.boxShadow = '0 2px 6px rgba(102,126,234,0.1)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = '#f0f0f0';
                                            e.currentTarget.style.background = '#fff';
                                            e.currentTarget.style.transform = 'translateY(0)';
                                            e.currentTarget.style.boxShadow = 'none';
                                        }}
                                        >
                                             <div style={{
                                                 width: 32,
                                                 height: 32,
                                                 borderRadius: '8px',
                                                 background: color,
                                                 display: 'flex',
                                                 alignItems: 'center',
                                                 justifyContent: 'center',
                                                 marginRight: 10,
                                                 fontSize: 20,
                                                 color: '#fff',
                                                 flexShrink: 0
                                             }}>
                                                {React.createElement(getIcon(child.icon))}
                                            </div>
                                            <span style={{ fontSize: 12, color: '#333', fontWeight: 500, lineHeight: '1.3', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {child.name}
                                            </span>
                                        </div>
                                    </a>
                                </UI.Col>
                            );
                        })}
                    </UI.Row>
                </div>
            );
        });
    }

    renderQuickActions() {
        var actions = [
            { href: '/Self/Order/orders', icon: ShoppingCartOutlined, color: '#1677ff', label: '订单管理' },
            { href: '/Self/Finance/invoice', icon: FileTextOutlined, color: '#52c41a', label: '发票管理' },
            { href: '/Self/Finance/recharge', icon: WalletOutlined, color: '#fa8c16', label: '充值缴费' },
            { href: '/report/template/list', icon: FileExcelOutlined, color: '#722ed1', label: '报表模板' },
            { href: '/Self/corp/info', icon: BuildOutlined, color: '#13c2c2', label: '企业管理' },
        ];
        return (
            <UI.Row gutter={[8, 8]}>
                {actions.map((item, idx) => (
                    <UI.Col span={8} key={idx}>
                        <a href={item.href} style={{ textDecoration: 'none' }}>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '8px 10px',
                                borderRadius: '6px',
                                background: '#fff',
                                border: '1px solid #f0f0f0',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.borderColor = item.color;
                                e.currentTarget.style.background = `${item.color}06`;
                                e.currentTarget.style.transform = 'translateY(-1px)';
                                e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.06)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.borderColor = '#f0f0f0';
                                e.currentTarget.style.background = '#fff';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                            }}
                            >
                                 <item.icon style={{ fontSize: 20, color: item.color, marginRight: 6, flexShrink: 0 }} />
                                <span style={{ fontSize: 12, color: '#333', fontWeight: 500 }}>{item.label}</span>
                            </div>
                        </a>
                    </UI.Col>
                ))}
            </UI.Row>
        );
    }

    renderCompactList(data, type) {
        if (!Array.isArray(data) || data.length === 0) {
            return (
                <div style={{ textAlign: 'center', padding: '20px', color: '#8c8c8c', fontSize: 13 }}>
                    <QuestionCircleOutlined style={{ marginRight: 6, opacity: 0.4 }} />
                    暂无{type === 'news' ? '新闻' : '通知'}
                </div>
            );
        }
        return (
            <div className="compact-list">
                {data.map((item, index) => (
                    <div
                        key={index}
                        onClick={() => {
                            this.setState({ newsCurr: item, newsShow: true });
                        }}
                        style={{
                            cursor: 'pointer',
                            padding: '6px 0',
                            borderBottom: index < data.length - 1 ? '1px solid #f5f5f5' : 'none'
                        }}
                    >
                        <div style={{ fontSize: 13, color: '#333', lineHeight: '1.4' }}>{item.title || item.Title}</div>
                        <small style={{ fontSize: 11, color: '#8c8c8c' }}>{item.publishAt || item.PublishAt || ''}</small>
                    </div>
                ))}
            </div>
        );
    }

    renderRecentOrders() {
        var that = this;
        var columns = [
            {
                title: '订单号',
                dataIndex: 'orderId',
                key: 'orderId',
                ellipsis: true,
                render: (text) => <span style={{ fontSize: 13, fontFamily: 'monospace' }}>{text}</span>
            },
            {
                title: '状态',
                dataIndex: 'fulfill',
                key: 'fulfill',
                width: 100,
                render: (text) => text
                    ? <UI.Tag color="success" style={{ margin: 0, fontSize: 11 }}>已完成</UI.Tag>
                    : <UI.Tag color="warning" style={{ margin: 0, fontSize: 11 }}>待处理</UI.Tag>
            },
            {
                title: '创建时间',
                dataIndex: 'create_at',
                key: 'create_at',
                width: 180,
                render: (text) => <span style={{ fontSize: 12, color: '#8c8c8c' }}>{text || '-'}</span>
            },
        ];
        return (
            <UI.Table
                columns={columns}
                dataSource={that.state.recentOrders}
                rowKey="orderId"
                size="small"
                pagination={{ pageSize: 5, size: 'small', showSizeChanger: false }}
                locale={{ emptyText: '暂无订单数据' }}
                style={{ marginTop: -4 }}
            />
        );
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

        var metrics = [
            { title: '可用服务', value: level2Menus.length, icon: AppstoreOutlined, color: '#667eea', suffix: '个' },
            { title: '总订单', value: that.state.orderStats.total, icon: ShoppingCartOutlined, color: '#1677ff', suffix: '笔' },
            { title: '待处理订单', value: that.state.orderStats.pending, icon: ClockCircleOutlined, color: '#fa8c16', suffix: '笔' },
            { title: '已完成订单', value: that.state.orderStats.completed, icon: CheckCircleOutlined, color: '#52c41a', suffix: '笔' },
            { title: '交易总额', value: that.state.financeStats.totalAmount.toFixed(2), icon: MoneyCollectOutlined, color: '#722ed1', prefix: '¥' },
            { title: '待处理金额', value: that.state.financeStats.pendingAmount.toFixed(2), icon: WalletOutlined, color: '#f093fb', prefix: '¥' },
        ];

        return (
            <div style={{ padding: '0 4px' }}>
                {/* Header Bar */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 16,
                    padding: '0 4px'
                }}>
                    <div>
                        <h2 style={{ fontSize: 21, fontWeight: 600, color: '#1a1a1a', margin: 0, lineHeight: 1.2 }}>
                            工作台
                        </h2>
                        <p style={{ fontSize: 13, color: '#8c8c8c', margin: '4px 0 0' }}>
                            欢迎回来，{that.state.staf?.nickName || '用户'}
                        </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                        <SearchOutlined style={{ fontSize: 16, color: '#8c8c8c', cursor: 'pointer' }} />
                        <UI.Badge count={0} showZero size="small" dot style={{ boxShadow: 'none' }}>
                            <BellOutlined style={{ fontSize: 16, color: '#8c8c8c' }} />
                        </UI.Badge>
                        <UI.Dropdown
                            menu={{
                                items: [
                                    { key: 'profile', label: '账户信息', onClick: () => { window.location.href = '/corp/info'; } },
                                    { key: 'logout', label: '退出登录', onClick: () => { window.location.href = BaseUrl.SSO; } },
                                ],
                            }}
                            trigger={['click']}
                        >
                            <UserOutlined style={{ fontSize: 16, color: '#8c8c8c', cursor: 'pointer' }} />
                        </UI.Dropdown>
                    </div>
                </div>

                {/* 用量概览：配额占用环形进度 + 账户余额（T6.1 新增，失败降级不影响其余内容） */}
                {that.renderUsageOverview()}

                {/* Metrics Row - Golden Ratio: primary span=5, secondary span=3 */}
                <UI.Row gutter={[12, 12]} style={{ marginBottom: 20 }}>
                    {metrics.slice(0, 3).map((m, idx) => (
                        <UI.Col span={5} key={idx}>
                            <div style={{
                                background: '#fff',
                                borderRadius: '12px',
                                padding: '18px',
                                border: '1px solid #f0f0f0',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.15s ease',
                                cursor: 'default',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                            }}>
                                <div style={primaryMetricIconStyle(m.color)}>
                                    <m.icon style={{ fontSize: 26, color: m.color }} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 14, color: '#8c8c8c', marginBottom: 4 }}>{m.title}</div>
                                    <div style={{ fontSize: 26, fontWeight: 600, color: '#1a1a1a', lineHeight: 1.2 }}>
                                        {m.prefix || ''}{m.value}{m.suffix || ''}
                                    </div>
                                </div>
                            </div>
                        </UI.Col>
                    ))}
                    {metrics.slice(3, 6).map((m, idx) => (
                        <UI.Col span={3} key={idx + 3}>
                            <div style={{
                                background: '#fff',
                                borderRadius: '10px',
                                padding: '12px 14px',
                                border: '1px solid #f0f0f0',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.15s ease',
                                cursor: 'default',
                                boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                            }}>
                                <div style={secondaryMetricIconStyle(m.color)}>
                                    <m.icon style={{ fontSize: 20, color: m.color }} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 2 }}>{m.title}</div>
                                    <div style={{ fontSize: 20, fontWeight: 600, color: '#1a1a1a', lineHeight: 1.2 }}>
                                        {m.prefix || ''}{m.value}{m.suffix || ''}
                                    </div>
                                </div>
                            </div>
                        </UI.Col>
                    ))}
                </UI.Row>

                {/* Main Grid */}
                <UI.Row gutter={[12, 12]}>
                 {/* Left Column */}
                 <UI.Col span={15}>
                        {/* Service Navigation */}
                        <UI.Card
                            title={<span style={{ fontSize: 14, fontWeight: 600 }}><AppstoreOutlined style={{ marginRight: 6, color: '#667eea' }} />服务导航</span>}
                            style={cardStyle}
                            styles={{ body: { padding: '12px 16px 16px' } }}
                        >
                            {that.renderServiceGroups()}
                        </UI.Card>

                        {/* Recent Orders */}
                        <UI.Card
                            title={<span style={{ fontSize: 14, fontWeight: 600 }}><FileTextOutlined style={{ marginRight: 6, color: '#667eea' }} />最近订单</span>}
                            styles={{ ...cardStyle, marginTop: 20 }}
                            styles={{ body: { padding: '12px 16px' } }}
                        >
                            {that.renderRecentOrders()}
                        </UI.Card>
                    </UI.Col>

                     {/* Right Column */}
                     <UI.Col span={9}>
                        {/* Quick Actions */}
                        <UI.Card
                            title={<span style={{ fontSize: 14, fontWeight: 600 }}><ThunderboltOutlined style={{ marginRight: 6, color: '#667eea' }} />快捷操作</span>}
                            style={cardStyle}
                            styles={{ body: { padding: '12px 16px 16px' } }}
                        >
                            {that.renderQuickActions()}
                        </UI.Card>

                        {/* Notifications */}
                        <UI.Card
                            title={<span style={{ fontSize: 14, fontWeight: 600 }}><BellOutlined style={{ marginRight: 6, color: '#667eea' }} />通知公告</span>}
                            styles={{ ...cardStyle, marginTop: 20 }}
                            styles={{ body: { padding: '8px 16px 12px' } }}
                        >
                            {that.renderCompactList(that.state.notifys, 'notify')}
                        </UI.Card>

                        {/* News */}
                        <UI.Card
                            title={<span style={{ fontSize: 14, fontWeight: 600 }}><ReadOutlined style={{ marginRight: 6, color: '#667eea' }} />新闻动态</span>}
                            styles={{ ...cardStyle, marginTop: 20 }}
                            styles={{ body: { padding: '8px 16px 12px' } }}
                        >
                            {that.renderCompactList(that.state.news, 'news')}
                        </UI.Card>
                    </UI.Col>
                </UI.Row>

                {/* News Modal */}
                <UI.Modal
                    width={680}
                    footer={null}
                    open={that.state.newsShow}
                    onCancel={() => {
                        that.setState({ newsShow: false });
                    }}
                    destroyOnHidden
                >
                    <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12, color: '#1a1a1a' }}>
                        {that.state.newsCurr?.title || that.state.newsCurr?.Title || '详情'}
                    </h2>
                    <UI.Divider style={{ margin: '0 0 16px' }} />
                    <div style={{ fontSize: 14, lineHeight: 1.8, color: '#333' }} dangerouslySetInnerHTML={{__html: that.state.newsCurr?.content ? that.sanitizeHtml(that.state.newsCurr.content) : that.state.newsCurr?.Content ? that.sanitizeHtml(that.state.newsCurr.Content) : ''}} />
                </UI.Modal>
            </div>
        );
    }
}
