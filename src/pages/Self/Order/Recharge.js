import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import HttpPost from "../../../utils/request";
import { getDimebiaClient } from "../../../utils/dimebia";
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
            loading: false,
            dimebiaPayment: null,
            paymentUrl: null,
            showPaymentModal: false
        }
    }
    
    componentDidMount() {
        this.initDimebia()
        this.GetOrderInformation()
        this.GetOrderItems()
        this.GetPayment()
    }
    
    initDimebia = () => {
        // 初始化 Dimebia 支付客户端
        const dimebia = getDimebiaClient({
            appId: process.env.REACT_APP_DIMEBIA_APP_ID || 'your-app-id',
            secretKey: process.env.REACT_APP_DIMEBIA_SECRET_KEY || 'your-secret-key',
            apiUrl: process.env.REACT_APP_DIMEBIA_API_URL || 'https://api.dimebia.com/v1'
        });
        this.setState({ dimebiaPayment: dimebia });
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
        var segments = window.location.pathname.split('/');
        var last = segments.pop();
        if (!last || last === 'recharge') return null;
        return last;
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
    Handle = async (values)=>{
        var that = this
        var orderId = this.getOrderId();
        if (!orderId) {
            UI.message.error("订单ID不存在")
            return
        }
        
        values.orderId = orderId;
        that.setState({ loading: true })
        
        try {
            // 首先调用后端接口创建支付订单
            const response = await HttpPost("system/order/cart/recharge", values);
            
            if (response.data.code === 200) {
                if (response.data.data.code === 200) {
                    const action = response.data.data.action;
                    const paymentData = response.data.data;
                    
                    // 处理不同的支付动作
                    if (action === "ended" || action === "success") {
                        UI.message.success("支付成功，系统将返回产品页面");
                        setTimeout(() => {
                            if (that.state.orderItems && that.state.orderItems[0] && that.state.orderItems[0].sku && that.state.orderItems[0].sku.item) {
                                window.location.href = that.state.orderItems[0].sku.item.sys_url;
                            } else {
                                window.location.href = '/';
                            }
                        }, 2000);
                    } else if (action === "URL" || action === "redirect") {
                        // 跳转到支付页面
                        if (paymentData.url) {
                            window.location.href = paymentData.url;
                        } else {
                            UI.message.error("支付链接无效");
                        }
                    } else if (action === "dimebia") {
                        // 使用 Dimebia 支付
                        this.handleDimebiaPayment(paymentData);
                    } else {
                        // 默认处理
                        UI.message.success("订单创建成功，请等待支付确认");
                    }
                } else {
                    UI.message.warning(paymentData?.msg || "支付失败");
                }
            } else {
                UI.message.error(response.data.msg || "发生系统错误，请稍后重试!");
            }
        } catch (error) {
            console.error('Payment error:', error);
            UI.message.error("网络错误，请稍后重试");
        } finally {
            that.setState({ loading: false });
        }
    }
    
    // 处理 Dimebia 支付
    handleDimebiaPayment = async (paymentData) => {
        const { dimebiaPayment } = this.state;
        if (!dimebiaPayment) {
            UI.message.error("支付系统未初始化");
            return;
        }
        
        try {
            // 调用 Dimebia 创建支付订单
            const dimebiaOrder = await dimebiaPayment.createOrder({
                orderId: this.getOrderId(),
                amount: this.getTotalAmount() * 100, // 转换为分
                description: `订单 ${this.getOrderId()} 支付`,
                callbackUrl: `${window.location.origin}/api/payment/callback`,
                returnUrl: `${window.location.origin}/`
            });
            
            if (dimebiaOrder.code === 200) {
                // 显示支付二维码或跳转支付链接
                if (dimebiaOrder.data?.payment_url) {
                    this.setState({ 
                        paymentUrl: dimebiaOrder.data.payment_url,
                        showPaymentModal: true 
                    });
                } else if (dimebiaOrder.data?.qr_code) {
                    this.setState({ 
                        paymentUrl: dimebiaOrder.data.qr_code,
                        showPaymentModal: true 
                    });
                }
            } else {
                UI.message.error(dimebiaOrder.msg || "支付创建失败");
            }
        } catch (error) {
            console.error('Dimebia payment error:', error);
            UI.message.error("支付系统错误，请稍后重试");
        }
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
                            
                            {/* Dimebia 支付弹窗 */}
                            <UI.Modal
                                title="扫码支付"
                                open={that.state.showPaymentModal}
                                onCancel={() => this.setState({ showPaymentModal: false, paymentUrl: null })}
                                footer={null}
                            >
                                {that.state.paymentUrl && (
                                    <div style={{textAlign: 'center'}}>
                                        <UI.Button type="link" href={that.state.paymentUrl} target="_blank">
                                            点击打开支付链接
                                        </UI.Button>
                                        <div style={{marginTop: 16, color: '#666'}}>
                                            请使用支付宝或微信扫描二维码完成支付
                                        </div>
                                    </div>
                                )}
                            </UI.Modal>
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
