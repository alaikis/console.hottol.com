import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import HttpPost from "../../../utils/request";
import * as load from "../../../utils/loading"

export class FormRadio extends React.Component{
    constructor(props) {
        super(props);
    }
    render() {
        if (!this.props.vls || !Array.isArray(this.props.vls)) {
            return null
        }
        return (
            this.props.vls.map(function(vl){
                return (
                    <UI.Radio key={vl} value={vl}>{vl}</UI.Radio>
                )
            })
        )
    }
}

export default class ItemDetail extends React.Component{
    constructor(props) {
        super(props);
        this.state = {
            item: {currency: 'CNY',standard_mapping: {}, item_type: {need_ref_client: false, app_domain: null}},
            defaultQty: 1,
            variants: [],
            price: 0,
            currVariant: {sale_price: 0},
            clients: [],
            loading: false
        }
    }

    componentDidMount() {
        this.GetItemInformation()
        this.GetVariants()
        this.GetClients()
    }
    
    getItemMpn = () => {
        return window.location.pathname.split('/').pop();
    }

    GetClients = () => {
        let para = {};
        para.pageNumber = 1;
        para.pageSize = 99999;
        var that = this;
        HttpPost('grant/application/client/list',para).then(function (resp) {
            if (resp.data.code === 200 && resp.data.data) {
                that.setState({
                    clients: resp.data.data.data || []
                })
            }
        }).catch(() => {
            that.setState({ clients: [] })
        })
    }
    
    GetVariants = () => {
        var that = this;
        var mpn = this.getItemMpn();
        if (!mpn) return;
        
        var para = {};
        para.mpn = mpn;
        HttpPost("system/item/variant", para).then(function (res) {
            load.HasLoaded();
            let dd = res.data.data;
            if (dd && Array.isArray(dd) && dd.length > 0) {
                that.setState({
                    variants: dd,
                    currVariant: dd[0]
                })
            } else {
                that.setState({ variants: [], currVariant: {sale_price: 0} })
            }
        }).catch(() => {
            load.HasLoaded();
            that.setState({ variants: [], currVariant: {sale_price: 0} })
        })
    }
    
    GetVariant = (vls) => {
        var that = this;
        var varant = null;
        if (!vls || Object.keys(vls).length === 0) return null;
        
        var checkStr = Object.values(vls).sort().toString();
        var data = that.state.variants;
        
        for (var i = 0; i < data.length; i ++) {
            try {
                var curr = Object.values(JSON.parse(data[i].standard)).sort().toString()
                if (curr === checkStr) {
                    varant = data[i];
                    that.setState({
                        currVariant: varant
                    })
                    break;
                }
            } catch (e) {
                continue;
            }
        }
        return varant;
    }
    
    GetItemInformation = () => {
        var that = this;
        var para = {};
        var mpn = this.getItemMpn();
        if (!mpn) return;
        
        para.mpn = mpn;
        HttpPost("system/service/detail", para).then(function (res) {
            let dd = res.data.data;
            if (dd) {
                try {
                    dd.standard_mapping = JSON.parse(dd.standard_mapping || '{}');
                } catch (e) {
                    dd.standard_mapping = {};
                }
                that.setState({
                    item: dd
                })
            }
        }).catch(() => {
            that.setState({ item: {currency: 'CNY',standard_mapping: {}, item_type: {need_ref_client: false, app_domain: null}} })
        })
    }
    
    SelectNewService = (event)=>{
        var varList = this.state.variants;
        var that = this;
        for (var i = 0; i < varList.length;i++){
            try {
                var curr = JSON.parse(varList[i].standard);
                if (curr[event.target.name] === event.target.value){
                    that.setState({
                        currVariant: varList[i]
                    })
                }
            } catch (e) {
                continue;
            }
        }
    }
    
    Handle = (values) =>{
        var that = this;
        var para = {};
        Object.assign(para, values);
        var params = para;
        var para = {}
        
        if (!this.state.item || !this.state.item.item_type || !this.state.item.item_type.fields) {
            UI.message.error("商品信息不完整")
            return
        }
        
        try {
            Object.keys(JSON.parse(this.state.item.item_type.fields)).forEach(curr=>{
                para[curr]=values[curr]
            })
        } catch (e) {
            UI.message.error("商品信息解析失败")
            return
        }
        
        var varaiant = this.GetVariant(para);
        if (that.state.item.item_type.app_domain) {
            params['property[domain]'] = that.state.item.item_type.app_domain
        }
        var property = {}
        Object.keys(params).forEach(key=>{
            if (key.indexOf('property')!==-1) {
                property[key.replace('property[','').replace(']','')]=params[key]
                delete params[key]
            }
        })
        params.property = property
        if (varaiant) {
            params.sku = varaiant.id;
            load.Loading();
            HttpPost("system/order/submit", params).then(function (res) {
                load.HasLoaded();
                if (res.data.code === 200) {
                    if (res.data.data.code === 200) {
                        window.location.href = `/purchase/recharge/${res.data.data.orderId}`
                    } else {
                        UI.message.error(res.data.data.error || "无法创建新的订单")
                    }
                } else {
                    UI.message.error(res.data.msg || "无法创建新的订单")
                }
            }).catch(() => {
                load.HasLoaded();
                UI.message.error("网络错误，请稍后重试")
            })
        } else {
            UI.message.error("不存在采购的商品或则采购商品已经下架")
        }
    }
    
    /**
     * 域名检查
     * @param rule
     * @param value
     * @param callback
     */
    DomainCheck = (rule,value,callback)=>{
        var that = this
        var domain = 'hottol.com'
        if (that.state.item && that.state.item.item_type && that.state.item.item_type.app_domain) {
            if (that.state.item.item_type.app_domain.indexOf('appify.cn')!==-1){
                domain = 'appify.cn'
            } else if (that.state.item.item_type.app_domain.indexOf('hottol.com')!==-1){
                domain = 'hottol.com'
            }
        }
        
        var check = that.state.item.item_type.app_domain.replace(`.${domain}`,'')
        if (check.length > 0) {
            value = `${value}.${check}`
        }
        var para = {}
        para.domain = domain
        para.subdomain = value
        HttpPost("system/servcice/application/doamin/exist",para).then(function (resp) {
            if (resp.data.code === 200) {
                if (resp.data.data.code === 200) {
                    callback()
                } else {
                    callback(resp.data.data.error || "域名已被占用")
                }
            } else {
                callback(resp.data.msg || "域名检查失败")
            }
        }).catch(() => {
            callback("网络错误")
        })
    }
    
    render() {
        var that = this
        const Client = () =>{
            if (that.state.item && that.state.item.item_type && that.state.item.item_type.need_ref_client) {
                return (
                    <UI.Form.Item 
                        label="关联终端" 
                        name='property[client]' 
                        rules={[{required:true,message:"请选择关联终端"}]}
                    >
                        <UI.Select 
                            placeholder="请选择关联终端" 
                            options={that.state.clients.map(function(cl){ 
                                return {value: cl.id, label: cl.name} 
                            })} 
                        />
                    </UI.Form.Item>
                )
            } else {
                return null
            }
        }
        
        const Domain = ()=>{
            if (that.state.item && that.state.item.item_type && that.state.item.item_type.app_domain) {
                return (
                    <UI.Form.Item 
                        label="域名设置" 
                        name='property[subdomain]'
                        rules={[
                            {required:true,message:"请选择关联终端"},
                            {validator: that.DomainCheck}
                        ]}
                    >
                        <UI.Input 
                            addonAfter={that.state.item.item_type.app_domain} 
                            placeholder="请配置您所期望的域名，使用根域名请输入@" 
                        />
                    </UI.Form.Item>
                )
            } else {
                return null
            }
        }
        
        const Choose = () =>{
            if (!that.state.item || !that.state.item.standard_mapping || Object.keys(that.state.item.standard_mapping).length === 0) {
                return null
            }
            
            return (
                Object.keys(that.state.item.standard_mapping).map(function(curr) {
                    return (
                        <UI.Form.Item
                            key={curr}
                            name={curr}
                            rules={[{required:true,message:`请选择${that.state.item.standard_mapping[curr].name || curr}`}]}
                            label={that.state.item.standard_mapping[curr].name || curr}
                        >
                            <UI.Radio.Group onChange={that.SelectNewService} name={curr}>
                               <FormRadio vls={that.state.item.standard_mapping[curr].values || []}/>
                            </UI.Radio.Group>
                        </UI.Form.Item>
                    )
                })
            )
        }
        
        if (Object.keys(this.state.item).length === 0 && !this.state.loading) {
            return (
                <div style={{textAlign:"center",background:"#ffffff",marginTop:"3.2rem",padding:"3.2rem"}}>
                    <UI.Spin size="large" tip="等待产品加载..."/>
                </div>
            )
        }
        
        var that = this;
        return (
            <div>
                <PageHeader
                    title="产品在线采购"
                    onBack={()=>{
                        window.history.back()
                    }}
                    subTitle={that.state.item && that.state.item.sub_title ? that.state.item.sub_title : '产品详情'}
                />
                    <div style={{width: "60%", margin: "26px auto",padding:"2.2rem",background:"#ffffff"}}>
                        <h2>{that.state.item && that.state.item.title ? that.state.item.title : '未知产品'}</h2>
                        {that.state.item && that.state.item.sub_title && (
                            <small style={{marginBottom:"5.6rem"}}>{that.state.item.sub_title}</small>
                        )}
                        <UI.Form onFinish={this.Handle} labelCol={{span:24}} labelAlign={"left"}>
                            <Choose/>
                            <Domain/>
                            <UI.Form.Item 
                                label="采购数量" 
                                name="qty" 
                                rules={[{required:true,message:"请输入采购数量"}]} 
                            >
                                <UI.InputNumber min={1} max={99999} defaultValue={1}/>
                            </UI.Form.Item>
                            <Client/>
                            <UI.Form.Item style={{textAlign:'right'}}>
                                <h2 style={{color:"red"}}>
                                    {that.state.currVariant && that.state.currVariant.sale_price ? 
                                        that.state.currVariant.sale_price.toFixed(2) : '0.00'}
                                </h2>
                                <span style={{marginLeft: '8px'}}>
                                    {that.state.item && that.state.item.currency ? that.state.item.currency : 'CNY'}
                                </span>
                            </UI.Form.Item>
                            {that.state.item && that.state.item.is_saas_service &&
                            <UI.Form.Item 
                                label="管理端域名" 
                                name="property[adminDomain]" 
                                rules={[{required:true,message:"请输入管理端域名"}]}
                            >
                                <UI.Input placeholder={"请输入管理端域名"}/>
                            </UI.Form.Item>
                            }
                            {that.state.item && that.state.item.with_client &&
                            <UI.Form.Item 
                                label="客户端域名" 
                                name="property[clientDomain]" 
                                rules={[{required:true,message:"请输入客户端域名"}]}
                            >
                                <UI.Input placeholder={"请输入客户端域名"}/>
                            </UI.Form.Item>
                            }
                            <UI.Form.Item style={{textAlign:'right'}}>
                                <UI.Button type="primary" shape="round" htmlType="submit">
                                    提交订单
                                </UI.Button>
                            </UI.Form.Item>
                        </UI.Form>
                    </div>
            </div>
        )
    }
}
