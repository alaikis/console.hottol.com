import React,{Component} from "react";
import RouterView,{SSORouter} from "../routes/router";
import {FontAwesomeIcon, faBell} from "../utils/icons";
import fas from "../utils/icons"
import { resolveMenuIcon } from "../utils/icons"
import { groupServiceMenus, ADMIN_GROUP_DEFS } from "../utils/fixmenu"

import {Select,Badge} from "antd";
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import {createBrowserHistory } from "history"
import HttpPost, { clearSsoRedirectGuard } from "../utils/request";
import apis from "../utils/apis";
import { Loading } from "../utils/loading";
import { RouterProvider } from 'react-router-dom'
import { SearchOutlined, BellOutlined, UserOutlined, LogoutOutlined, SecurityScanOutlined, WalletOutlined, TeamOutlined, QuestionCircleOutlined, AppstoreOutlined, SettingOutlined, MenuOutlined } from '@ant-design/icons'
const {Option} = Select;
const history = createBrowserHistory()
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
            parentNode: null,
            tenantList: [],
            currentTenant: null
        }
    };
    componentDidMount() {
        Promise.all([
            this.getUserMenu(),
            this.getCurrStaff(),
            this.getCurrentTenantInfo(),
            this.getTenantListData(),
            Promise.resolve(this.appInitial())
        ]).then(() => {
            this.getParentNavNode()
        })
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
        return Promise.resolve()
    }
    /**
     * 当前登陆员工
     */
    getCurrStaff=()=>{
        var that = this
        return HttpPost('system/user/current').then(function (resp) {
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
     * 当前生效租户（T6.5）：/tenant/current 返回 {tenantId, tenantName}，
     * 用于 Header 展示当前租户名；同时把生效租户写入 localStorage.currentTenantId，
     * 保证后续请求携带一致的 X-Tenant-Id。
     * 说明：单租户用户写入的是其默认租户（TenantFilter 快速路径恒放行，行为与不携带等价）；
     * 多租户用户首次进入未切换时写入默认租户，切换后由 handleSwitchTenant 覆盖。
     */
    getCurrentTenantInfo = ()=>{
        var that = this
        return apis.getCurrentTenant().then(function (resp) {
            var data = resp.data && resp.data.data
            if (resp.data.code === 200 && data && data.tenantId) {
                that.setState({currentTenant: data})
                localStorage.setItem('currentTenantId', String(data.tenantId))
            } else {
                that.setState({currentTenant: null})
            }
        }).catch(() => {
            that.setState({currentTenant: null})
        })
    }
    /**
     * 当前用户所属租户列表（T6.5）：/tenant/list 返回 [{tenantId, tenantName}]（切换下拉数据源）。
     * 空数组（存量单租户用户）→ Header 不显示切换下拉，只显示当前租户名。
     */
    getTenantListData = ()=>{
        var that = this
        return apis.getTenantList().then(function (resp) {
            var list = Array.isArray(resp.data.data) ? resp.data.data : []
            that.setState({tenantList: list})
        }).catch(() => {
            that.setState({tenantList: []})
        })
    }
    /**
     * 切换租户（T6.5）：调用后端 /tenant/switch 校验目标租户归属（防越权）→
     * 成功后更新本地请求上下文（localStorage.currentTenantId）→ 刷新页面
     * （组件重新挂载会以新 X-Tenant-Id 重新拉取动态菜单 /system/user/menu/list 与当前页数据，
     * 菜单/数据随租户生效；动态菜单 T6.4 按当前租户套餐能力过滤）。
     * 校验失败（无权切换到该租户）提示错误，不更新本地上下文（仍停留在原租户）。
     */
    handleSwitchTenant = (tenantId)=>{
        var that = this
        apis.switchTenant(tenantId).then(function (resp) {
            var data = resp.data && resp.data.data
            if (resp.data.code !== 200 || !data || !data.tenantId) {
                UI.message.error((resp.data && resp.data.msg) || '切换租户失败')
                return
            }
            localStorage.setItem('currentTenantId', String(data.tenantId))
            UI.message.success('已切换到租户：' + (data.tenantName || data.tenantId))
            setTimeout(function () {
                window.location.reload()
            }, 300)
        }).catch(() => {
            UI.message.error('切换租户失败，请稍后重试')
        })
    }
    /**
     * Header 当前租户展示块（T6.5）：
     * - 单租户用户（tenantList 为空）：只显示当前租户名（+ 图标），不显示切换下拉；
     * - 多租户用户（tenantList 非空）：显示切换下拉（列出用户所属租户），切换后刷新；
     * - currentTenant 未加载完成（接口未返回）时显示占位。
     */
    renderTenantBlock() {
        var that = this
        var tenantList = Array.isArray(that.state.tenantList) ? that.state.tenantList : []
        var currentTenant = that.state.currentTenant
        var icon = <FontAwesomeIcon icon={fas.faBuilding} style={{marginRight: '6px', color: '#FFFFFF'}}/>
        if (!currentTenant || !currentTenant.tenantId) {
            return null
        }
        var tenantName = currentTenant.tenantName || ''
        if (tenantList.length === 0) {
            // 单租户：只显示当前租户名
            return <span className="hdr-tenant-static">{icon}{tenantName}</span>
        }
        // 多租户：切换下拉（数据源 = 用户所属租户，value = 当前生效租户）
        return (
            <div className="hdr-tenant">
                {icon}
                <UI.Select
                    className="hdr-tenant-select"
                    size="small"
                    style={{width: 180}}
                    popupClassName="hdr-tenant-dropdown"
                    value={currentTenant.tenantId}
                    onChange={that.handleSwitchTenant}
                    options={tenantList.map(function (t) {
                        return {value: t.tenantId, label: t.tenantName || t.tenantId}
                    })}
                />
            </div>
        )
    }
    /**
     * 获得员工目录
     */
    getUserMenu = () =>{
        var that = this
        return HttpPost("system/user/menu/list").then(function (res) {
            var menus = Array.isArray(res.data.data) ? res.data.data : []
            that.setState({
                menuList: menus
            })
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

    /**
     * 侧栏服务菜单按业务域分组构造（T6.2）
     * 分组定义与一级菜单 → 业务域映射见 src/utils/fixmenu.js（groupServiceMenus）
     * @param {Array} menuList 后端 /system/user/menu/list 返回的菜单数组
     * @returns {Array} antd Menu items（仅包含非空分组）
     */
    buildGroupedMenuItems(menuList) {
        var that = this
        var groups = groupServiceMenus(menuList)
        return groups.map(function (group) {
            // 分组图标：其他服务兜底用方块图标，其余按分组定义图标解析
            var gicon = group.key === 'others'
                ? fas.faCubes
                : resolveMenuIcon({name: group.name, icon: group.icon})
            return {
                key: 'grp-' + group.key,
                icon: <FontAwesomeIcon icon={gicon}/>,
                label: group.name,
                children: group.items.map(function (item) {
                    var subMenus = menuList.filter(function (sub) { return sub.top === item.id; })
                    // 一级菜单含子菜单：渲染为子菜单（保持原 key 与叶子链接不变）
                    // 注意：antd Menu items 必须用 label 渲染可见文字，title 仅作 tooltip
                    if (subMenus.length > 0) {
                        return {
                            key: item.id,
                            icon: <FontAwesomeIcon icon={resolveMenuIcon(item)}/>,
                            label: item.name,
                            children: subMenus.map(function (sub) {
                                var href = sub.redirect_url ? sub.redirect_url : sub.router
                                return {
                                    key: sub.id,
                                    icon: <FontAwesomeIcon icon={resolveMenuIcon(sub)}/>,
                                    label: href ? <a href={href} style={{color: 'inherit', textDecoration: 'none'}}>{sub.name}</a> : sub.name
                                }
                            })
                        }
                    }
                    // 一级菜单无子菜单：按重定向/路由直接渲染为链接
                    // T6.2 修复轮次：redirect_url 与 router 均为空时渲染为纯文本标签，避免 <a href={undefined}> 死链
                    var leafHref = item.redirect_url ? item.redirect_url : item.router
                    return {
                        key: item.id,
                        icon: <FontAwesomeIcon icon={resolveMenuIcon(item)}/>,
                        label: leafHref ? <a href={leafHref} style={{color: 'inherit', textDecoration: 'none'}}>{item.name}</a> : item.name
                    }
                })
            }
        })
    }

    /**
     * 计算侧栏 Menu 的默认展开分组 key（T6.2 修复轮次）
     * defaultSelectedKeys=['1'] 指向的菜单可能位于默认关闭的分组子菜单内，
     * 仅保留旧默认 '8'（本就无实际匹配）会导致选中高亮藏在折叠分组里不可见。
     * 故挂载时从分组结果反查默认选中 id 所在分组（grp-<key>）并入 defaultOpenKeys。
     * @param {Array} menuList 后端 /system/user/menu/list 返回的菜单数组
     * @returns {Array} antd Menu 默认展开的 key 数组
     */
    getDefaultOpenKeys(menuList) {
        var defaultSelectedKeys = ['1']
        // 保留旧默认展开 key，保证与原行为兼容
        var openKeys = ['8']
        groupServiceMenus(menuList).forEach(function (group) {
            group.items.some(function (item) {
                if (defaultSelectedKeys.indexOf(String(item.id)) !== -1) {
                    openKeys.push('grp-' + group.key)
                    return true
                }
                return false
            })
        })
        return openKeys
    }

    /**
     * 管理区入口下拉项（T6.3）
     * 仅超级管理员可见：system/user/current 返回的用户对象 superUser 字段为 true。
     * 返回扁平下拉项（label 为链接），供 Header 右侧「管理区」图标下拉使用。
     * 注意：此权限判断仅为前端 UI 收敛；后端 /admin/* 接口另有 AdminAuthFilter HMAC 签名保护。
     * @returns {Array|null} 下拉 items；非管理员返回 null
     */
    buildAdminMenuItems() {
        var that = this
        var staf = that.state.staf || {}
        if (!staf.superUser) {
            return null
        }
        var items = []
        ADMIN_GROUP_DEFS.forEach(function (group) {
            items.push({key: 'grp-' + group.key, type: 'group', label: group.name})
            group.items.forEach(function (item) {
                items.push({
                    key: 'manage-' + item.key,
                    label: <a href={item.path} rel="noopener noreferrer">{item.name}</a>
                })
            })
        })
        return items
    }

render() {
        var that = this
        var currpath = history.location.pathname;
        var menuList = Array.isArray(this.state.menuList) ? this.state.menuList : [];
        var adminMenuItems = that.buildAdminMenuItems();
        var userName = that.state.staf?.nickName || '用户';
        var userInitial = userName.charAt(0).toUpperCase();

        if (currpath === '/sso') {
            return (
                <SSORouter/>
            )
        } else {
            return (
                <div id="app">
                    <div id="hdr" className="hdr">
                        {/* 左侧：折叠 + 品牌 */}
                        <div className="hdr-left">
                            <button
                                className="hdr-toggle"
                                aria-label="折叠侧栏"
                                title="折叠 / 展开侧栏"
                                onClick={this.exchangeCollapsed}>
                                <MenuOutlined />
                            </button>
                            <a className="hdr-brand" href="/">
                                <span className="hdr-brand-mark" aria-hidden="true">H</span>
                                <span className="hdr-brand-text">HOTTOL<span className="hdr-brand-sub">河图洛书</span></span>
                            </a>
                        </div>

                        {/* 中部：全局菜单搜索 */}
                        <div className="hdr-search">
                            <UI.Select
                                className="hdr-search-select"
                                showSearch
                                style={{ width: '100%' }}
                                placeholder="搜索菜单…"
                                prefix={<SearchOutlined style={{ color: 'rgba(255,255,255,0.45)' }} />}
                                optionFilterOnInput={(input, option) => {
                                    var label = (option && option.children) || '';
                                    return String(label).toLowerCase().indexOf(input.toLowerCase()) >= 0;
                                }}
                                notFoundContent={null}
                                filterOption={false}
                                size="middle"
                                dropdownMatchSelectWidth={false}
                                popupClassName="hdr-search-dropdown"
                                options={that.state.menuList.map(function (item) {
                                    return {
                                        value: String(item.id),
                                        children: item.name,
                                        router: item.router || item.redirect_url
                                    };
                                })}
                                onSelect={(value, option) => {
                                    var target = option && option.router;
                                    if (target) {
                                        window.location.href = target;
                                    }
                                }}
                            />
                        </div>

                        {/* 右侧：租户 / 功能图标 / 通知 / 用户 */}
                        <div className="hdr-right">
                            {that.renderTenantBlock()}
                            <div className="hdr-sep" aria-hidden="true" />
                            <UI.Dropdown
                                menu={{
                                    items: [
                                        {key: "iamfinanceinvoice", label: (<span><WalletOutlined style={{marginRight: 8}}/>支付记录</span>), onClick: () => { window.location.href = "/user/finance/bills"; }},
                                        {key: "iamorderlist", label: (<span><WalletOutlined style={{marginRight: 8}}/>消费流水</span>), onClick: () => { window.location.href = "/user/finance/invoice"; }},
                                        {key: "iamfinancerecharge", label: (<span><WalletOutlined style={{marginRight: 8}}/>在线充值</span>), onClick: () => { window.location.href = "/user/finance/invoice"; }},
                                        {type: 'divider'},
                                        {key: "iamcorpinfo", label: (<span><TeamOutlined style={{marginRight: 8}}/>企业管理</span>), onClick: () => { window.location.href = "/corp/info"; }},
                                    ],
                                }}
                                trigger={['click']}
                                placement="bottomRight"
                                overlayClassName="hdr-dropdown"
                            >
                                <button className="hdr-ico" title="费用与组织" aria-label="费用与组织">
                                    <AppstoreOutlined />
                                </button>
                            </UI.Dropdown>
                            <UI.Dropdown
                                menu={{
                                    items: [
                                        {key: "iamhelp", label: (<span><QuestionCircleOutlined style={{marginRight: 8}}/>帮助中心</span>), onClick: () => { window.open("https://support.alaikis.com", "_blank"); }},
                                        {key: "iamworkorder", label: (<span><QuestionCircleOutlined style={{marginRight: 8}}/>创建工单</span>), onClick: () => { window.location.href = "/case/workorder"; }},
                                    ],
                                }}
                                trigger={['click']}
                                placement="bottomRight"
                                overlayClassName="hdr-dropdown"
                            >
                                <button className="hdr-ico" title="帮助" aria-label="帮助">
                                    <QuestionCircleOutlined />
                                </button>
                            </UI.Dropdown>
                            {adminMenuItems && (
                                <UI.Dropdown
                                    menu={{items: adminMenuItems}}
                                    trigger={['click']}
                                    placement="bottomRight"
                                    overlayClassName="hdr-dropdown"
                                >
                                    <button className="hdr-ico" title="管理区" aria-label="管理区">
                                        <SettingOutlined />
                                    </button>
                                </UI.Dropdown>
                            )}
                            <button className="hdr-ico hdr-bell" title="通知" aria-label="通知">
                                <Badge count={this.state.NotifyCount} overflowCount={9} size="small" className="hdr-bell-badge">
                                    <BellOutlined />
                                </Badge>
                            </button>
                            <UI.Dropdown
                                menu={{
                                    items: [
                                        {key: "iaminfo", label: (<span><UserOutlined style={{marginRight: 8}}/>基本信息</span>), onClick: () => { window.location.href = "/corp/info"; }},
                                        {key: "iamsecurity", label: (<span><SecurityScanOutlined style={{marginRight: 8}}/>安全管理</span>), onClick: () => { window.location.href = "/corp/info"; }},
                                        {type: 'divider'},
                                        {key: "logout", label: (<span style={{color: '#ff4d4f'}}><LogoutOutlined style={{marginRight: 8}}/>退出登录</span>), onClick: () => {
                                            localStorage.removeItem("appToken");
                                            localStorage.removeItem("currentTenantId");
                                            clearSsoRedirectGuard();
                                            Loading()
                                            setTimeout(function () {
                                                window.location.reload()
                                            }, 5000)
                                        }},
                                    ],
                                }}
                                trigger={['click']}
                                placement="bottomRight"
                                overlayClassName="hdr-dropdown"
                            >
                                <div className="hdr-user">
                                    <div className="hdr-user-avatar">{userInitial}</div>
                                    <span className="hdr-user-name">{userName}</span>
                                </div>
                            </UI.Dropdown>
                        </div>
                    </div>

                    <div id="sidebar" style={{width: this.state.sidewidth}}>
                        <div className="sidebar-brand" style={{display: that.state.collapsed ? 'none' : 'flex'}}>
                            <div className="sidebar-brand-icon">H</div>
                            <span className="sidebar-brand-text">HOTTOL 河图洛书</span>
                        </div>
                        <UI.Menu inlineCollapsed={this.state.collapsed}
                                  defaultOpenKeys={that.getDefaultOpenKeys(menuList)}
                                  defaultSelectedKeys={['1']}
                                  mode="inline"
                                  items={that.buildGroupedMenuItems(menuList)} />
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
