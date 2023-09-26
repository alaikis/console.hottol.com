import React,{Component} from "react";
import RouterView,{SSORouter} from "../routes/router";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faBell} from "@fortawesome/fontawesome-free-solid"
import * as fa from "@fortawesome/fontawesome-free-solid"
import {Select,Dropdown,Badge,Spin,Menu,Button,Divider} from "antd";
import * as UI from 'antd'
import {createBrowserHistory } from "history"
import "./layout.css"
import HttpPost from "../utils/request";
import { Loading } from "../utils/loading";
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
            sidewidth: "68px"
        }
    };
    componentDidMount() {
        this.getUserMenu()
        this.getCurrStaf()
    }
    /**
     * 当前登陆员工
     */
    getCurrStaf=()=>{
        var that = this
        HttpPost('system/getuser').then(function (resp) {
            that.setState({
                staf:resp.data.data
            })
        })
    }
    /**
     * 获得员工目录
     */
    getUserMenu = () =>{
        var that = this
        HttpPost("system/usermenu").then(function (res) {
            that.setState({
                menuList: res.data.data
            })
        })
    }
     /**
     *侧边栏状态修改
     */
    exchangeCollapsed = () => {
        var that = this
        var sidebarWidth = !that.state.collapsed ? "68px" : "256px"
        this.setState({
            collapsed: !that.state.collapsed,
            sidewidth: sidebarWidth
        })
    }
    render() {
        var that = this
        var currpath = history.location.pathname;
        if (currpath === '/sso') {
            return (
                <div id="sign" style={{height:"100vh",width:"100vw",backgroundColor:"rgba(0,0,0,.7)"}}>
                    <Spin size="large" tip="Verifying Your Information..."/>
                    <SSORouter/>
                </div>
            )
        } else {
            return (
                <div id="app">
                    <div id="topNav" style={{background:'#475669', color: 'white',display:'flex',alignItems:'center',paddingLeft:'26px',paddingRight:'26px'}}>
                        <div style={{display:'flex',justifyContent:'flex-start',alignItems:'center'}}>
                            <ul id="topL">
                                <li>
                                    <a href="/" style={{textDecoration:'none'}}>
                                        <span style={{color:'#FFFFFF',fontSize:'22px',fontWeight:'bolder'}}>HOTTOL 洛河图志</span>
                                    </a>
                                </li>
                                <li>
                                    <Select defaultValue="中文简体" style={{ width: '160PX',borderRadius:'16px' }}>
                                        <Option value="zh_CN">中文简体</Option>
                                        <Option value="zh_Tw">中文繁体</Option>
                                        <Option value="en">ENGLISH</Option>
                                    </Select>
                                </li>
                            </ul>
                        </div>
                        <div style={{flex:1,textAlign:'right'}}>
                            <Menu className="topRightMenu" mode="horizontal" style={{backgroundColor:'#475669',borderBottom:'none',color:'#FFFFFF'}}>
                                <SubMenu title="费用与成本">
                                    <Menu.Item key="iamfinanceinvoice">
                                        <a href="/user/finance/bills" rel="noopener noreferrer">支付记录</a>
                                    </Menu.Item>
                                    <Menu.Item key="iamorderlist">
                                        <a href="/user/finance/invoice" rel="noopener noreferrer">消费流水</a>
                                    </Menu.Item>
                                    <Menu.Item key="iamfinancerecharge">
                                        <a href="/user/finance/recharge" rel="noopener noreferrer">在线充值</a>
                                    </Menu.Item>
                                </SubMenu>
                                <SubMenu title="企业与组织">
                                    <Menu.Item key="iamcorpinfo">
                                        <a href="/corp/info" rel="noopener noreferrer">企业管理</a>
                                    </Menu.Item>
                                    <Menu.Item key="iamcorpstaf">
                                        <a href="/corp/staf" rel="noopener noreferrer">员工管理</a>
                                    </Menu.Item>
                                    <Menu.Item key="corpbu">
                                        <a href="/corp/bu" rel="noopener noreferrer">组织管理</a>
                                    </Menu.Item>
                                </SubMenu>
                                <SubMenu title="帮助">
                                    <Menu.Item key="iamhelp">
                                        <a href="https://support.alaikis.com" target="_blank" rel="noopener noreferrer">帮助中心</a>
                                    </Menu.Item>
                                    <Menu.Item key="iamworkorder">
                                        <a href="/case/workorder" rel="noopener noreferrer">创建工单</a>
                                    </Menu.Item>
                                    <Menu.Item key="iamadvance">
                                        <a href="/case/advance" rel="noopener noreferrer">专家服务</a>
                                    </Menu.Item>
                                </SubMenu>
                                <SubMenu title={'您好! ' + this.state.staf.nickName}>
                                    <Menu.Item key="iaminfo">
                                        <a href="/iam/info" rel="noopener noreferrer">基本信息</a>
                                    </Menu.Item>
                                    <Menu.Item key="iamsecurity">
                                        <a href="/iam/security" rel="noopener noreferrer">安全管理</a>
                                    </Menu.Item>
                                    <Menu.Item>
                                        <Button style={{color:'black',padding:'0'}} type="link" onClick={()=>{
                                            localStorage.removeItem("appToken");
                                            Loading()
                                            setTimeout(function () {
                                                window.location.reload()
                                            }, 5000)
                                        }}>退出登陆</Button>
                                    </Menu.Item>
                                </SubMenu>
                                <Menu.Item>
                                    <Badge count={this.state.NotifyCount} overflowCount={9} dot={true} size="mini" showZero>
                                        <FontAwesomeIcon icon={faBell} style={{fontSize:'16px'}}/>
                                    </Badge>
                                </Menu.Item>
                            </Menu>
                        </div>
                    </div>
                    <div id="body" style={{display:'flex',justifyContent:'flex-start'}}>
                        <div id="sidebar" style={{width: this.state.sidewidth}}>
                            <div id="sidebarbtn" style={{paddingLeft:'12px'}}>
                                <UI.Button onClick={this.exchangeCollapsed} type="link" style={{marginTop:'32px',color:"#000000",fontWeight:"bold",fontSize:'20px'}}>
                                    <FontAwesomeIcon icon={fa.faBars}/>
                                </UI.Button>
                            </div>
                            <UI.Divider/>
                            <UI.Menu inlineCollapsed={this.state.collapsed} 
                            defaultOpenKeys={['8']}
                            defaultSelectedKeys={['1']}
                            mode="inline">
                            <SubMenu id="fullmenu" key={'fullmenu'} icon={<FontAwesomeIcon icon={fa.faCubes}/>} title={that.state.collapsed ? '' : '服务导航'}  popupClassName="sidepopup">
                                {this.state.menuList.map(mn => {
                                    if (mn.top === 0 ) {
                                        return (
                                            <UI.Menu.ItemGroup className="full_menu_item" title={mn.name} key={mn.id}>
                                                {this.state.menuList.map(mnn => {
                                                    if(mnn.top === mn.id) {
                                                        return (
                                                            <UI.Menu.Item key={`${mn.id}-${mnn.id}`}>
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
                                {this.state.menuList.map(item => {
                                    if (item.top ===0) {
                                        return (
                                            <SubMenu key={item.id} icon={<FontAwesomeIcon icon={fa[item.icon]}/>} title={that.state.collapsed ?  '' :  item.name}>
                                               {that.state.menuList.map(sub=>{
                                                   if(sub.top === item.id) {
                                                       return (
                                                           <UI.Menu.Item key={sub.id}>
                                                               <a href={sub.router}>{sub.name}</a>
                                                           </UI.Menu.Item>
                                                       )
                                                   }
                                               })}
                                            </SubMenu>
                                        )
                                    }
                                })}
                            </UI.Menu>
                        </div>
                       {that.state.collapsed ? 
                         <div id="bodycontaniner" style={{width: ' calc(100vw - 120px)',marginLeft:'94px'}}>
                                <RouterView/>
                            </div>
                            :
                             <div id="bodycontaniner" style={{width: 'calc(100vw - 308px',marginLeft:'286px'}}>
                                <RouterView/>
                            </div>
                        }
                    </div>
                </div>
            )
        }
    }
}
