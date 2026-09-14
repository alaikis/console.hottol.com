import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { getUsageAggregate } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 用量统计（T5.3）
 * 按租户+资源+日聚合的用量查询。
 */
export default class UsageList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tablePage: { total: 0, currPage: 1 },
            tableLoad: false,
            searchKey: {},
            credMissing: false,
        };
    }

    componentDidMount() {
        this.GetTable();
    }

    MakeSearch = (params) => {
        this.setState({ searchKey: params });
        var that = this;
        setTimeout(function () {
            that.GetTable(1);
        }, 200);
    }

    GetTable = (page = 1) => {
        var that = this;
        var para = { pageNumber: page, pageSize: 15 };
        Object.assign(para, that.state.searchKey);
        that.setState({ tableLoad: true, credMissing: false });
        AdminPost('admin/usage/aggregate', para).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '用量统计获取失败');
                return;
            }
            var data = resp.data.data || {};
            that.setState({
                tableData: Array.isArray(data.data) ? data.data : [],
                tablePage: { total: data.total || 0, currPage: page }
            });
        }).catch(function (err) {
            that.setState({ tableLoad: false });
            if (err && err.isAdminCredentialError) {
                that.setState({ credMissing: true });
                return;
            }
            UI.message.error('请求失败，请稍后重试');
        });
    }

    render() {
        var that = this;
        var columns = [
            { title: '租户ID', dataIndex: 'tenant_id', key: 'tenant_id', width: 100 },
            { title: '租户名称', dataIndex: 'tenant_name', key: 'tenant_name', width: 150 },
            { title: '资源类型', dataIndex: 'resource', key: 'resource', width: 100, render: function (v) {
                var map = { sms: '短信', email: '邮件', storage: '存储', api_call: 'API调用' };
                return <UI.Tag>{map[v] || v}</UI.Tag>;
            }},
            { title: '统计日期', dataIndex: 'date', key: 'date', width: 120, render: function (v) { return v || '-'; } },
            { title: '用量', dataIndex: 'used', key: 'used', width: 120 },
            { title: '配额上限', dataIndex: 'limit', key: 'limit', width: 110, render: function (v) { return v === -1 ? '无限' : v; } },
            { title: '使用率', dataIndex: 'usage_rate', key: 'usage_rate', width: 100, render: function (v) {
                if (v === null || v === undefined) return '-';
                return <UI.Progress percent={Math.min(Math.round(v * 100), 100)} size="small" status={v >= 0.8 ? 'exception' : 'normal'} />;
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="用量统计" subTitle="用量统计 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="用量统计" subTitle="套餐与用量 · 管理区（调用 /admin/usage/aggregate）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"租户名称"} name={"tenant_name__icontains"}>
                            <UI.Input placeholder={"请输入租户名称"}/>
                        </UI.Form.Item>
                        <UI.Form.Item label={"资源类型"} name={"resource"}>
                            <UI.Select placeholder="全部" allowClear>
                                <UI.Select.Option value="sms">短信</UI.Select.Option>
                                <UI.Select.Option value="email">邮件</UI.Select.Option>
                                <UI.Select.Option value="storage">存储</UI.Select.Option>
                                <UI.Select.Option value="api_call">API调用</UI.Select.Option>
                            </UI.Select>
                        </UI.Form.Item>
                        <UI.Form.Item label={"日期起始"} name={"date_from"}>
                            <UI.DatePicker allowClear />
                        </UI.Form.Item>
                        <UI.Form.Item label={"日期截止"} name={"date_to"}>
                            <UI.DatePicker allowClear />
                        </UI.Form.Item>
                        <UI.Form.Item>
                            <UI.Button type={"primary"} htmlType={"submit"}>搜索</UI.Button>
                        </UI.Form.Item>
                    </UI.Form>
                </div>
                <div style={{ marginTop: '22px' }}>
                    <UI.Table
                        rowKey={function (record) { return record.tenant_id + '_' + record.resource + '_' + record.date; }}
                        dataSource={this.state.tableData}
                        columns={columns}
                        loading={this.state.tableLoad}
                        pagination={<UI.Pagination total={this.state.tablePage.total} defaultCurrent={this.state.tablePage.currPage} showSizeChanger />}
                    />
                </div>
            </div>
        );
    }
}
