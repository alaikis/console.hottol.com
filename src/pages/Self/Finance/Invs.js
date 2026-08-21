import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import HttpPost,{UploadProps} from "../../../utils/request";
import * as load from "../../../utils/loading"

const {Search, TextArea}=UI.Input;

export default class Invoice extends React.Component{
    constructor(props) {
        super(props);
        this.state={
            orders:[],
            tablePage: {total: 0,currPage:1,pageSize:15},
            tableLoad: false,
            searchKey: {}
        }
    }
    componentDidMount() {
        this.GetTable(1)
    }

    MakeSearch=(keywords)=>{
        var that = this;
        this.setState({
            searchKey: Object.assign(that.state.searchKey,{id: keywords})
        })
        that.GetTable(1)
    }
    
    GetTable=(page,pageSize=20)=>{
        let that = this;
        let para = {};
        para.pageNumber = page;
        para.pageSize = pageSize;
        Object.assign(para, that.state.searchKey)
        that.setState({
            tableLoad: true
        })
        HttpPost('system/transaction/list',para).then(function (resp) {
            that.setState({
                tableLoad: false
            })
            if (resp.data.code === 200 && resp.data.data) {
                var curr = {
                    total: resp.data.data.total || 0,
                    currPage: page
                }
                that.setState({
                    tableData: resp.data.data.data || [],
                    tablePage: curr
                })
            } else {
                that.setState({
                    tableData: [],
                    tablePage: curr
                })
            }
        }).catch(() => {
            that.setState({
                tableLoad: false,
                tableData: []
            })
        })
    }
    
    render() {
        var tableConfig = [
            {
                title:'流水号',
                dataIndex: 'id',
                key: 'id',
                width: "120",
                ellipsis: true,
            },
            {
              title: "订单号",
              dataIndex: "order_id",
              key: "order_id"
            },
            {
                title:'已结算',
                dataIndex: 'effected',
                key: 'effected',
                render: function (v,row,index) {
                    return (
                        <UI.Tag color={row.effected ? "success" : "error"}>
                            {row.effected ? "已结算" : "待支付"}
                        </UI.Tag>
                    )
                }
            },
            {
                title: "结算金额",
                dataIndex: "amount",
                key: "amount",
                render: function (v,row,index) {
                    if (v !== null && v !== undefined) {
                        return Math.abs(v).toFixed(2)
                    }
                    return '0.00'
                }
            },
            {
                title: "结算货币",
                dataIndex: "currency",
                key: "currency",
                render: function (v,row,index) {
                    return v || 'CNY'
                }
            },
            {
                title: "科目",
                dataIndex: "amount",
                key: "amount",
                render: function (v,row,index) {
                    if (v !== null && v !== undefined) {
                        return v > 0 ? <UI.Tag color="success">收入</UI.Tag> : <UI.Tag color="error">支出</UI.Tag>
                    }
                    return '-'
                }
            },
            {
                title: "支付方式",
                dataIndex: "payment",
                key: "payment",
                render: function (v,row,index) {
                    if (v && v.name) {
                        return v.name
                    }
                    return '暂无'
                }
            },
            {
                title: "支付渠道",
                dataIndex: "payment",
                key: "payment",
                render: function (v,row,index) {
                    if (v && v.grant && v.grant.name) {
                        return v.grant.name
                    }
                    return '暂无'
                }
            },
            {
                title:'结算时间',
                dataIndex: 'create_at',
                key: 'create_at',
                render: function (v,row,index) {
                    if (v) {
                        var dd = new Date(v)
                        return dd.toLocaleDateString()+' '+dd.toLocaleTimeString()
                    }
                    return '-'
                }
            },
            {
                title:'最后更新',
                dataIndex: 'update_at',
                key: 'update_at',
                render: function (v,row,index) {
                    if (v) {
                        var dd = new Date(v)
                        return dd.toLocaleDateString()+' '+dd.toLocaleTimeString()
                    }
                    return '-'
                }
            }
        ]
        return (
            <div>
                <PageHeader
                    title="用户消费流水"
                    subTitle="用户可对历史消费进入查看与管理"/>
                <div id="tablecontains">
                    <div id="toolbar">
                        <Search 
                            placeholder="请输入订单号,流水号,结算单号..." 
                            enterButton="订单搜索" 
                            size="large" 
                            onSearch={this.MakeSearch}
                        />
                    </div>
                </div>
                <div id="table">
                    <UI.Table
                        rowKey="id"
                        dataSource={this.state.tableData}
                        columns={tableConfig}
                        loading={this.state.tableLoad}
                        pagination={{
                            onChange:this.GetTable,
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
