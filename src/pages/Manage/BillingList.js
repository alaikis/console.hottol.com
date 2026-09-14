import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { getBillingBalanceList, getBillingPriceList, updateBillingPrice, getTransactionList } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 计费管理（T5.5）
 * 资源单价配置 + 租户余额查询。
 */
export default class BillingList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            activeTab: 'price',
            priceData: [],
            pricePage: { total: 0, currPage: 1 },
            priceLoad: false,
            balanceData: [],
            balancePage: { total: 0, currPage: 1 },
            balanceLoad: false,
            transData: [],
            transPage: { total: 0, currPage: 1 },
            transLoad: false,
            searchKey: {},
            credMissing: false,
        };
    }

    componentDidMount() {
        this.GetPriceTable();
        this.GetBalanceTable();
        this.GetTransTable();
    }

    handleTabChange = (key) => {
        this.setState({ activeTab: key });
    }

    // ---- 单价管理 ----
    GetPriceTable = (page = 1) => {
        var that = this;
        var para = { pageNumber: page, pageSize: 15 };
        that.setState({ priceLoad: true, credMissing: false });
        AdminPost('admin/billing/price/list', para).then(function (resp) {
            that.setState({ priceLoad: false });
            if (resp.data.code !== 200) { UI.message.error(resp.data.msg || '单价列表获取失败'); return; }
            var data = resp.data.data || {};
            that.setState({ priceData: Array.isArray(data.data) ? data.data : [], pricePage: { total: data.total || 0, currPage: page } });
        }).catch(function (err) {
            that.setState({ priceLoad: false });
            if (err && err.isAdminCredentialError) { that.setState({ credMissing: true }); return; }
            UI.message.error('请求失败');
        });
    }

    handlePriceUpdate = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '更新单价',
            content: (
                <UI.Form labelCol={{ span: 8 }} wrapperCol={{ span: 14 }}>
                    <UI.Form.Item label="新单价">
                        <UI.InputNumber style={{ width: '100%' }} defaultValue={record.unit_price} min={0} step={0.01} />
                    </UI.Form.Item>
                </UI.Form>
            ),
            okText: '确认',
            cancelText: '取消',
            onOk: function () {
                AdminPost('admin/billing/price/update', { id: record.id, unit_price: record.unit_price }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('更新成功');
                        that.GetPriceTable(that.state.pricePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || '更新失败');
                    }
                }).catch(function () { UI.message.error('请求失败'); });
            }
        });
    }

    // ---- 余额查询 ----
    GetBalanceTable = (page = 1) => {
        var that = this;
        var para = { pageNumber: page, pageSize: 15 };
        that.setState({ balanceLoad: true });
        AdminPost('admin/billing/balance/list', para).then(function (resp) {
            that.setState({ balanceLoad: false });
            if (resp.data.code !== 200) { UI.message.error(resp.data.msg || '余额列表获取失败'); return; }
            var data = resp.data.data || {};
            that.setState({ balanceData: Array.isArray(data.data) ? data.data : [], balancePage: { total: data.total || 0, currPage: page } });
        }).catch(function (err) {
            that.setState({ balanceLoad: false });
            if (err && err.isAdminCredentialError) { that.setState({ credMissing: true }); return; }
            UI.message.error('请求失败');
        });
    }

    // ---- 交易记录 ----
    GetTransTable = (page = 1) => {
        var that = this;
        var para = { pageNumber: page, pageSize: 15 };
        that.setState({ transLoad: true });
        AdminPost('admin/billing/transaction/list', para).then(function (resp) {
            that.setState({ transLoad: false });
            if (resp.data.code !== 200) { UI.message.error(resp.data.msg || '交易记录获取失败'); return; }
            var data = resp.data.data || {};
            that.setState({ transData: Array.isArray(data.data) ? data.data : [], transPage: { total: data.total || 0, currPage: page } });
        }).catch(function (err) {
            that.setState({ transLoad: false });
            if (err && err.isAdminCredentialError) { that.setState({ credMissing: true }); return; }
            UI.message.error('请求失败');
        });
    }

    renderPriceTable = () => {
        var that = this;
        var columns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '资源类型', dataIndex: 'resource', key: 'resource', width: 120, render: function (v) {
                var map = { sms: '短信', email: '邮件', storage: '存储', api_call: 'API调用' };
                return <UI.Tag>{map[v] || v}</UI.Tag>;
            }},
            { title: '计费单位', dataIndex: 'unit', key: 'unit', width: 100 },
            { title: '单价', dataIndex: 'unit_price', key: 'unit_price', width: 120, render: function (v) { return '¥' + (v || 0).toFixed(4); } },
            { title: '生效时间', dataIndex: 'effective_at', key: 'effective_at', width: 170, render: function (v) { return v ? moment(v).format('YYYY-MM-DD HH:mm:ss') : '-'; } },
            { title: '操作', key: 'action', width: 100, render: function (record) {
                return <UI.Button type="link" size="small" onClick={function () { that.handlePriceUpdate(record); }}>更新单价</UI.Button>;
            }}
        ];
        return (
            <UI.Table
                rowKey="id"
                dataSource={this.state.priceData}
                columns={columns}
                loading={this.state.priceLoad}
                pagination={<UI.Pagination total={this.state.pricePage.total} defaultCurrent={this.state.pricePage.currPage} showSizeChanger />}
            />
        );
    }

    renderBalanceTable = () => {
        var columns = [
            { title: '租户ID', dataIndex: 'tenant_id', key: 'tenant_id', width: 100 },
            { title: '租户名称', dataIndex: 'tenant_name', key: 'tenant_name', width: 150 },
            { title: '当前余额', dataIndex: 'balance', key: 'balance', width: 120, render: function (v) { return '¥' + (v || 0).toFixed(2); } },
            { title: '充值总额', dataIndex: 'total_recharge', key: 'total_recharge', width: 120, render: function (v) { return '¥' + (v || 0).toFixed(2); } },
            { title: '消费总额', dataIndex: 'total_consume', key: 'total_consume', width: 120, render: function (v) { return '¥' + (v || 0).toFixed(2); } },
            { title: '更新时间', dataIndex: 'updated_at', key: 'updated_at', width: 170 }
        ];
        return (
            <UI.Table
                rowKey="tenant_id"
                dataSource={this.state.balanceData}
                columns={columns}
                loading={this.state.balanceLoad}
                pagination={<UI.Pagination total={this.state.balancePage.total} defaultCurrent={this.state.balancePage.currPage} showSizeChanger />}
            />
        );
    }

    renderTransTable = () => {
        var columns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '租户ID', dataIndex: 'tenant_id', key: 'tenant_id', width: 100 },
            { title: '资源类型', dataIndex: 'resource', key: 'resource', width: 100 },
            { title: '数量', dataIndex: 'quantity', key: 'quantity', width: 100 },
            { title: '金额', dataIndex: 'amount', key: 'amount', width: 100, render: function (v) { return '¥' + (v || 0).toFixed(4); } },
            { title: '类型', dataIndex: 'type', key: 'type', width: 80, render: function (v) {
                return v === 'charge' ? <UI.Tag color="green">扣费</UI.Tag> : <UI.Tag color="blue">充值</UI.Tag>;
            }},
            { title: '时间', dataIndex: 'created_at', key: 'created_at', width: 170 }
        ];
        return (
            <UI.Table
                rowKey="id"
                dataSource={this.state.transData}
                columns={columns}
                loading={this.state.transLoad}
                pagination={<UI.Pagination total={this.state.transPage.total} defaultCurrent={this.state.transPage.currPage} showSizeChanger />}
            />
        );
    }

    render() {
        if (this.state.credMissing) {
            return (
                <div>
                    <PageHeader title="计费管理" subTitle="计费管理 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="计费管理" subTitle="费用中心 · 管理区（调用 /admin/billing/*）" />
                <UI.Tabs activeKey={this.state.activeTab} onChange={this.handleTabChange}>
                    <UI.Tabs.TabPane tab="单价配置" key="price">
                        <div style={{ marginTop: 16 }}>{this.renderPriceTable()}</div>
                    </UI.Tabs.TabPane>
                    <UI.Tabs.TabPane tab="租户余额" key="balance">
                        <div style={{ marginTop: 16 }}>{this.renderBalanceTable()}</div>
                    </UI.Tabs.TabPane>
                    <UI.Tabs.TabPane tab="交易记录" key="trans">
                        <div style={{ marginTop: 16 }}>{this.renderTransTable()}</div>
                    </UI.Tabs.TabPane>
                </UI.Tabs>
            </div>
        );
    }
}
