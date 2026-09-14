import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import { getQuotaList, updateQuotaLimit, resetQuotaUsed } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 配额管理（T5.2）
 * 按租户配置各项资源配额上限。
 */
export default class QuotaList extends React.Component {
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
        AdminPost('admin/quota/list', para).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '配额列表获取失败');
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

    handleReset = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '确认重置用量',
            content: '确定要重置租户「' + record.tenant_name + '」的「' + record.resource + '」配额用量吗？',
            okType: 'danger',
            onOk: function () {
                AdminPost('admin/quota/reset', { tenant_id: record.tenant_id, resource: record.resource }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('重置成功');
                        that.GetTable(that.state.tablePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || '重置失败');
                    }
                }).catch(function () { UI.message.error('请求失败'); });
            }
        });
    }

    render() {
        var that = this;
        var columns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '租户ID', dataIndex: 'tenant_id', key: 'tenant_id', width: 100 },
            { title: '租户名称', dataIndex: 'tenant_name', key: 'tenant_name', width: 140 },
            { title: '资源类型', dataIndex: 'resource', key: 'resource', width: 100, render: function (v) {
                var map = { sms: '短信', email: '邮件', storage: '存储', api_call: 'API调用' };
                return <UI.Tag>{map[v] || v}</UI.Tag>;
            }},
            { title: '配额上限', dataIndex: 'limit', key: 'limit', width: 110, render: function (v) { return v === -1 ? '无限' : v; } },
            { title: '已用量', dataIndex: 'used', key: 'used', width: 100 },
            { title: '剩余', dataIndex: 'remaining', key: 'remaining', width: 100, render: function (v) { return v === -1 ? '无限' : v; } },
            { title: '更新时间', dataIndex: 'updated_at', key: 'updated_at', width: 170 },
            { title: '操作', key: 'action', width: 100, render: function (record) {
                return (
                    <UI.Button type="link" size="small" danger onClick={function () { that.handleReset(record); }}>重置用量</UI.Button>
                );
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="配额管理" subTitle="配额管理 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="配额管理" subTitle="配额管理 · 管理区（调用 /admin/quota/list）" />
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
                        <UI.Form.Item>
                            <UI.Button type={"primary"} htmlType={"submit"}>搜索</UI.Button>
                        </UI.Form.Item>
                    </UI.Form>
                </div>
                <div style={{ marginTop: '22px' }}>
                    <UI.Table
                        rowKey="id"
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
