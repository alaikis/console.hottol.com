import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import HttpPost from "../../../utils/request";
import * as load from "../../../utils/loading"

const {Search, TextArea}=UI.Input;
export default class Orders extends React.Component{
    constructor(props) {
        super(props);
        this.state={
            orders:[],
            tableData: [],
            tablePage: {total: 0,currPage:1,pageSize:15},
            tableLoad: false,
            searchKey: {},
            paymentMethods: []
        }
    }
    componentDidMount() {
        this.GetOrder(1)
        this.GetPaymentMethods()
    }

    GetPaymentMethods = () => {
        var that = this;
        HttpPost('system/payment/method').then(function (res) {
            if (res.data.code === 200 && res.data.data) {
                that.setState({
                    paymentMethods: res.data.data
                })
            }
        }).catch(() => {
            // 静默失败
        })
    }
    
    MakeSearch=(keywords)=>{
        var that = this;
        this.setState({
            searchKey: Object.assign(that.state.searchKey,{id: keywords})
        })
        that.GetOrder(1)
    }
    GetOrder=(page,pageSize=10)=>{
        let that = this;
        let para = {};
        para.pageNumber = page;
        para.pageSize = pageSize;
        Object.assign(para, that.state.searchKey)
        that.setState({
            tableLoad: true
        })
        HttpPost('system/order/list',para).then(function (resp) {
            that.setState({
                tableLoad: false
            })
            var curr = {
                total: resp.data.data.total,
                currPage: page
            }
            that.setState({
                tableData: resp.data.data.data,
                tablePage: curr
            })
        }).catch(() => {
            that.setState({ tableLoad: false })
        })
    }
    
    handleManualDeploy = (row) => {
        var that = this
        var pata = {}
        pata.orderId = row.orderId
        load.Loading()
        HttpPost("system/workerorder/urge",pata).then(function (resp) {
            load.HasLoaded()
            if (resp.data.code===200){
                if (resp.data.data.code===200){
                    UI.message.success("订单交付完成")
                    that.GetOrder(that.state.tablePage.currPage)
                } else {
                    UI.message.warning(resp.data.data.error || "操作失败")
                }
            } else {
                UI.message.warning(resp.data.msg || "操作失败")
            }
        }).catch(() => {
            load.HasLoaded()
            UI.message.error("网络错误，请稍后重试")
        })
    }
    
    handleSettlement = (row) => {
        // 跳转到结算页面（使用保留的用户财务充值路由）
        window.location.href = `/user/finance/recharge/${row.orderId}`
    }

    render() {
        let that = this;
        let tableConfig = [
            {
                title:'订单号',
                dataIndex: 'orderId',
                key: 'orderId',
                width: "120",
                ellipsis: true,
            },
            {
                title: "交易流水号",
                dataIndex: 'transaction',
                key: 'transaction',
                width: "220",
                ellipsis: true,
                render: function(v,row,index){
                    if (row.transaction) {
                        return (
                            <span>{row.transaction.id || '暂无'}</span>
                        )
                    }else {
                        return <UI.Tag color="default">尚未结算</UI.Tag>
                    }
                }
            },
            {
                title: '订单交付',
                dataIndex: 'transaction',
                key: 'transaction',
                render: function (v,row,index) {
                    if (row.transaction) {
                        return (
                            <UI.Tag color={row.fulfill ? "success" : "error"}>
                                {row.fulfill ? "已交付" : "未交付"}
                            </UI.Tag>
                        )
                    }else {
                        return <UI.Tag color="warning">待结算</UI.Tag>
                    }
                }
            },
            {
                title: '是否支付',
                dataIndex: 'fulfill',
                key: 'fulfill',
                render: function (v,row,index) {
                    if (row.transaction) {
                        return (
                            <UI.Tag color={row.transaction.effected ? "success" : "error"}>
                                {row.transaction.effected ? "已支付" : "待支付"}
                            </UI.Tag>
                        )
                    }else {
                        return <UI.Tag color="warning">待结算</UI.Tag>
                    }
                }
            },
            {
                title: "下单时间",
                dataIndex: 'create_at',
                key: "create_at",
                render: function (value,row,index) {
                    if (value) {
                        var dd = new Date(value)
                        return dd.toLocaleDateString() + ' ' + dd.toLocaleTimeString()
                    }
                    return '-'
                }
            },
            {
                title: "订单管理",
                dataIndex: "opt",
                key: "opt",
                align:"right",
                fixed: "right",
                render: function (value,row,index) {
                    var opts = []
                    if (!row.fulfill) {
                        opts.push(
                            <UI.Button 
                                key="deploy"
                                type={"link"} 
                                onClick={()=>{that.handleManualDeploy(row)}}
                            >
                                手动部署
                            </UI.Button>
                        )
                    }
                    if (!row.transaction) {
                        opts.push(
                            <UI.Button 
                                key="settle"
                                type={"link"} 
                                onClick={()=>{that.handleSettlement(row)}}
                            >
                                立即结算
                            </UI.Button>
                        )
                    }
                    return opts
                }
            }
        ]
        return (
            <div>
                <PageHeader
                    title="产品订单管理"
                    subTitle="查看历史订单以及对订单进行售后处理以及结算"/>
                <div id="tablecontains">
                    <div id="toolbar">
                        <Search 
                            placeholder="请输入订单号..." 
                            enterButton="订单搜索" 
                            size="large" 
                            onSearch={this.MakeSearch}
                        />
                    </div>
                </div>
                <div id="table">
                    <UI.Table
                        rowKey="orderId"
                        dataSource={this.state.tableData}
                        columns={tableConfig}
                        loading={this.state.tableLoad}
                        pagination={{
                            onChange:this.GetOrder,
                            total:this.state.tablePage.total,
                            pageSize:10,
                            current:this.state.tablePage.currPage
                        }}
                    />
                </div>
            </div>
        )
    }
}
