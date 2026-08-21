import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import HttpPost,{UploadProps} from "../../../utils/request";
import * as load from "../../../utils/loading"

const {Search, TextArea}=UI.Input;

export default class Recharge extends React.Component{
    constructor(props) {
        super(props);
        this.state={
            withSku: null,
            order: {},
            orderItems: [],
            payment: [],
            loading: false
        }
    }
    componentDidMount() {
        this.GetOrderInformation()
        this.GetOrderItems()
        this.GetPayment()
    }
    
    GetPayment = ()=>{
        var that = this;
        HttpPost('system/payment/method').then(function (res) {
            if (res.data.code === 200 && res.data.data) {
                that.setState({
                    payment: res.data.data
                })
            }
        }).catch(() => {
            // 静默失败
        })
    }
    
    GetOrderItems = () =>{
        var that = this;
        var orderId = this.getOrderId();
        if (!orderId) return;
        
        var para = {};
        para.orderId = orderId;
        HttpPost("system/order/item/list",para).then(function (res) {
            if (res.data.code === 200 && res.data.data) {
                that.setState({
                    orderItems: res.data.data
                })
            }
        }).catch(() => {
            // 静默失败
        })
    }

    getOrderId = () =>{
        return window.location.pathname.split('/').pop();
    }

    GetOrderInformation = () =>{
        var that = this;
        var orderId = this.getOrderId();
        if (!orderId) return;
        
        var para = {};
        para.orderId = orderId;
        HttpPost("system/order/detail",para).then(function (res) {
            if (res.data.code === 200 && res.data.data) {
                that.setState({
                    order: res.data.data
                })
            }
        }).catch(() => {
            // 静默失败
        })
    }
    
    // 计算订单总价
    getTotalAmount = () => {
        var total = 0
        this.state.orderItems.forEach(function(item) {
            total += item.qty * item.price
        })
        return total
    }
    
    // 提交订单结算
    Handle = (values)=>{
        var that = this
        var orderId = this.getOrderId();
        if (!orderId) {
            UI.message.error("订单ID不存在")
            return
        }
        
        values.orderId = orderId;
        that.setState({ loading: true })
        
        HttpPost("system/order/cart/recharge",values).then(function (res) {
            that.setState({ loading: false })
            if (res.data.code===200){
                if (res.data.data.code ===200) {
                    if (res.data.data.action === "ended") {
                        UI.message.success("支付成功，系统将返回产品页面")
                        setTimeout(function () {
                            if (that.state.orderItems && that.state.orderItems[0] && that.state.orderItems[0].sku && that.state.orderItems[0].sku.item) {
                                window.location.href = that.state.orderItems[0].sku.item.sys_url
                            } else {
                                window.location.href = '/'
                            }
                        },2000)
                    } else if (res.data.data.action === "URL"){
                        if (res.data.data.url) {
                            window.location.href = res.data.data.url
                        } else {
                            UI.message.error("支付链接无效")
                        }
                    } else if (res.data.data.url) {
                        // 兼容新的支付流程
                        window.location.href = res.data.data.url
                    }
                } else {
                    UI.message.warning(res.data.data.msg || "支付失败")
                }
            } else {
                UI.message.error("发生系统错误，请稍后重试!")
            }
        }).catch(() => {
            that.setState({ loading: false })
            UI.message.error("网络错误，请稍后重试")
        })
    }
    
    tableConfig = [
        {
            title:'订单商品ID',
            dataIndex: 'id',
            key: 'id'
        },
        {
            title:"商品",
            dataIndex: "sku",
            key: "sku.item.title",
            render: function(v,row,index){
                if (row.sku && row.sku.item) {
                    return (
                        <div>
                            <h3>{row.sku.item.title || '未知商品'}</h3>
                            {row.sku.standard && tryParseJson(row.sku.standard) && (
                                <small style={{fontSize: '0.8rem'}}><b>产品规格: </b>{Object.values(tryParseJson(row.sku.standard)).join(' / ')}</small>
                            )}
                        </div>
                    )
                }
                return <span>未知商品</span>
            }
        },
        {
            title:"采购数量",
            dataIndex: "qty",
            key: "qty"
        },
        {
            title:'采购单价',
            dataIndex: 'price',
            key: 'price',
            render: function(v,row,index){
                return v ? v.toFixed(2) : '0.00'
            }
        },
        {
            title: "采购总价",
            dataIndex: 'price',
            render: function (v,row,index) {
                if (v && row.qty) {
                    return (
                        <span>{(row.qty * v).toFixed(2)} {row.currency || 'CNY'}</span>
                    )
                }
                return '0.00 CNY'
            }
        }
    ];
    
    render() {
        var that = this;
        var orderId = this.getOrderId();
        
        if (!orderId) {
            return (
                <div style={{marginTop:"25vh",textAlign:"center"}}>
                    <UI.Result
                        status="error"
                        title="订单不存在"
                        subTitle="请检查订单链接是否正确"
                    />
                </div>
            )
        }
        
        if (Object.keys(this.state.order).length === 0 && !this.state.loading) {
            return (
                <div style={{marginTop:"25vh",textAlign:"center"}}>
                    <UI.Spin size="large" tip="数据加载中，请稍后..."/>
                </div>
            )
        } else {
            return (
                <div>
                    <PageHeader
                        title="订单结算"
                        onBack={()=>{
                            window.history.back()
                        }}
                        subTitle="请选择合适的支付方式与优惠项目对订单进行结算"/>
                        <div style={{width:"70vw", margin:"0 auto"}}>
                            <div style={{marginTop:"3.6rem"}}>
                                <h2><strong>订单号: </strong>{that.state.order.orderId || orderId}</h2>
                                <div style={{marginTop:"2.6rem"}}>
                                    <UI.Table
                                        rowKey="id"
                                        pagination={false}
                                        dataSource={this.state.orderItems}
                                        columns={that.tableConfig}/>
                                </div>
                            </div>
                            <div style={{marginTop:'2rem', padding: '1rem', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '4px'}}>
                                <strong>订单总额: </strong>
                                <span style={{fontSize: '24px', color: '#52c41a'}}>{that.getTotalAmount().toFixed(2)}</span>
                                <span style={{marginLeft: '8px'}}>CNY</span>
                            </div>
                            <div style={{marginTop:'3.6rem'}}>
                                <UI.Form onFinish={this.Handle} labelCol={{span:24}} labelAlign={"left"}>
                                    <UI.Form.Item 
                                        label="支付方式" 
                                        name="payment" 
                                        rules={[{required:true,message:"请选择支付方式"}]}
                                    >
                                        <UI.Radio.Group>
                                            {that.state.payment.length > 0 ? that.state.payment.map(function(pay) {
                                                return (
                                                    <UI.Radio key={pay.id} value={pay.id}>{pay.name}</UI.Radio>
                                                )
                                            }) : (
                                                <UI.Radio value="default">默认支付</UI.Radio>
                                            )}
                                        </UI.Radio.Group>
                                    </UI.Form.Item>
                                    <UI.Form.Item style={{textAlign:'right'}}>
                                        <UI.Button 
                                            type="primary" 
                                            shape="round" 
                                            htmlType="submit"
                                            loading={that.state.loading}
                                        >
                                            立即结算
                                        </UI.Button>
                                    </UI.Form.Item>
                                </UI.Form>
                            </div>
                        </div>
                </div>
            )
        }
    }
}

// 安全解析JSON
function tryParseJson(str) {
    if (!str) return null
    try {
        return JSON.parse(str)
    } catch (e) {
        return null
    }
}
