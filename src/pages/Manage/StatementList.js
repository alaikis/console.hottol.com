import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { generateStatement, getStatementList, updateStatementStatus } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 账单管理（T5.6）
 * 月度账单生成、明细查询与状态管理。
 */
export default class StatementList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tablePage: { total: 0, currPage: 1 },
            tableLoad: false,
            searchKey: {},
            credMissing: false,
            generateVisible: false,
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
        AdminPost('admin/billing/statement/list', para).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '账单列表获取失败');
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

    handleGenerate = () => {
        var that = this;
        that.setState({ generateVisible: true });
    }

    handleGenerateOk = () => {
        var that = this;
        var form = that.state.genForm;
        if (!form) return;
        form.validateFields().then(function (values) {
            AdminPost('admin/billing/statement/generate', values).then(function (resp) {
                if (resp.data.code === 200) {
                    UI.message.success('账单生成成功');
                    that.setState({ generateVisible: false });
                    that.GetTable(1);
                } else {
                    UI.message.error(resp.data.msg || '生成失败');
                }
            }).catch(function () { UI.message.error('请求失败'); });
        }).catch(function () { });
    }

    handleConfirm = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '确认账单',
            content: '确定要确认账单「' + (record.period || '') + '」吗？确认后账单将发送给租户。',
            okType: 'primary',
            onOk: function () {
                AdminPost('admin/billing/statement/status', { id: record.id, status: 2 }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('确认成功');
                        that.GetTable(that.state.tablePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || '确认失败');
                    }
                }).catch(function () { UI.message.error('请求失败'); });
            }
        });
    }

    render() {
        var that = this;
        var columns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '账单周期', dataIndex: 'period', key: 'period', width: 120 },
            { title: '租户ID', dataIndex: 'tenant_id', key: 'tenant_id', width: 100 },
            { title: '租户名称', dataIndex: 'tenant_name', key: 'tenant_name', width: 140 },
            { title: '账单金额', dataIndex: 'total_amount', key: 'total_amount', width: 120, render: function (v) { return '¥' + (v || 0).toFixed(2); } },
            { title: '状态', dataIndex: 'status', key: 'status', width: 90, render: function (v) {
                var map = { 0: [<UI.Tag color="default">草稿</UI.Tag>, 0], 1: [<UI.Tag color="processing">生成中</UI.Tag>, 1], 2: [<UI.Tag color="success">已确认</UI.Tag>, 2], 3: [<UI.Tag color="blue">已发送</UI.Tag>, 3] };
                return map[v] ? map[v][0] : <UI.Tag>未知</UI.Tag>;
            }},
            { title: '生成时间', dataIndex: 'generated_at', key: 'generated_at', width: 170, render: function (v) { return v ? moment(v).format('YYYY-MM-DD HH:mm:ss') : '-'; } },
            { title: '操作', key: 'action', width: 120, render: function (record) {
                return record.status === 0 ? (
                    <UI.Button type="link" size="small" onClick={function () { that.handleConfirm(record); }}>确认</UI.Button>
                ) : '-';
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="账单管理" subTitle="账单管理 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="账单管理" subTitle="费用中心 · 管理区（调用 /admin/billing/statement/list）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"租户名称"} name={"tenant_name__icontains"}>
                            <UI.Input placeholder={"请输入租户名称"}/>
                        </UI.Form.Item>
                        <UI.Form.Item label={"账单周期"} name={"period"}>
                            <UI.Input placeholder={"如：2024-01"} />
                        </UI.Form.Item>
                        <UI.Form.Item>
                            <UI.Button type={"primary"} htmlType={"submit"}>搜索</UI.Button>
                            <UI.Button style={{ marginLeft: 8 }} onClick={that.handleGenerate}>生成账单</UI.Button>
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
                <UI.Modal title="生成账单" visible={this.state.generateVisible} onOk={this.handleGenerateOk} onCancel={function () { that.setState({ generateVisible: false }); }} width={480} okText="确定" cancelText="取消">
                    <UI.Form refProp={function (ref) { that.state.genForm = ref; }} labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
                        <UI.Form.Item name="year" label="年份" initialValue={new Date().getFullYear()} rules={[{ required: true }]}>
                            <UI.InputNumber min={2020} max={2030} style={{ width: '100%' }} />
                        </UI.Form.Item>
                        <UI.Form.Item name="month" label="月份" initialValue={new Date().getMonth() + 1} rules={[{ required: true }]}>
                            <UI.InputNumber min={1} max={12} style={{ width: '100%' }} />
                        </UI.Form.Item>
                    </UI.Form>
                </UI.Modal>
            </div>
        );
    }
}
