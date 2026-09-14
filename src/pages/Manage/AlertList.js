import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { getAlertRuleList, createAlertRule, updateAlertRule, deleteAlertRule, testAlertRule } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 告警规则（T5.4）
 * 阈值告警与超额策略配置。
 */
export default class AlertList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tablePage: { total: 0, currPage: 1 },
            tableLoad: false,
            searchKey: {},
            credMissing: false,
            modalVisible: false,
            modalTitle: '新增告警规则',
            modalData: {},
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
        AdminPost('admin/alert/rule/list', para).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '告警规则列表获取失败');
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

    handleCreate = () => {
        this.setState({ modalVisible: true, modalTitle: '新增告警规则', modalData: {} });
    }

    handleEdit = (record) => {
        this.setState({ modalVisible: true, modalTitle: '编辑告警规则', modalData: JSON.parse(JSON.stringify(record)) });
    }

    handleDelete = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '确认删除',
            content: '确定要删除告警规则「' + record.name + '」吗？',
            okType: 'danger',
            onOk: function () {
                AdminPost('admin/alert/rule/delete', { id: record.id }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('删除成功');
                        that.GetTable(that.state.tablePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || '删除失败');
                    }
                }).catch(function () { UI.message.error('请求失败'); });
            }
        });
    }

    handleTest = (record) => {
        var that = this;
        AdminPost('admin/alert/test', { rule_id: record.id }).then(function (resp) {
            if (resp.data.code === 200) {
                UI.message.success('测试发送成功，请检查通知渠道');
            } else {
                UI.message.error(resp.data.msg || '测试失败');
            }
        }).catch(function () { UI.message.error('请求失败'); });
    }

    handleModalOk = () => {
        var that = this;
        var form = that.state.modalForm;
        if (!form) return;
        form.validateFields().then(function (values) {
            var url = that.state.modalTitle === '新增告警规则' ? 'admin/alert/rule/create' : 'admin/alert/rule/update';
            AdminPost(url, Object.assign({ id: that.state.modalData.id || undefined }, values)).then(function (resp) {
                if (resp.data.code === 200) {
                    UI.message.success(that.state.modalTitle === '新增告警规则' ? '创建成功' : '更新成功');
                    that.setState({ modalVisible: false });
                    that.GetTable(that.state.tablePage.currPage);
                } else {
                    UI.message.error(resp.data.msg || '操作失败');
                }
            }).catch(function () { UI.message.error('请求失败'); });
        }).catch(function () { });
    }

    handleModalCancel = () => {
        this.setState({ modalVisible: false });
    }

    render() {
        var that = this;
        var columns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '规则名称', dataIndex: 'name', key: 'name', width: 160 },
            { title: '资源类型', dataIndex: 'resource', key: 'resource', width: 100, render: function (v) {
                var map = { sms: '短信', email: '邮件', storage: '存储', api_call: 'API调用' };
                return <UI.Tag>{map[v] || v}</UI.Tag>;
            }},
            { title: '阈值', dataIndex: 'threshold', key: 'threshold', width: 100 },
            { title: '触发条件', dataIndex: 'condition', key: 'condition', width: 100, render: function (v) {
                return v === 'gte' ? '>=' : v === 'lte' ? '<=' : v;
            }},
            { title: '通知渠道', dataIndex: 'channel', key: 'channel', width: 120 },
            { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: function (v) { return v === 1 ? <UI.Tag color="success">启用</UI.Tag> : <UI.Tag color="default">停用</UI.Tag>; } },
            { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170, render: function (v) { return v ? moment(v).format('YYYY-MM-DD HH:mm:ss') : '-'; } },
            { title: '操作', key: 'action', width: 160, render: function (record) {
                return (
                    <span>
                        <UI.Button type="link" size="small" onClick={function () { that.handleEdit(record); }}>编辑</UI.Button>
                        <UI.Button type="link" size="small" onClick={function () { that.handleTest(record); }}>测试</UI.Button>
                        <UI.Button type="link" size="small" danger onClick={function () { that.handleDelete(record); }}>删除</UI.Button>
                    </span>
                );
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="告警规则" subTitle="告警规则 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="告警规则" subTitle="费用中心 · 管理区（调用 /admin/alert/rule/list）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"规则名称"} name={"name__icontains"}>
                            <UI.Input placeholder={"请输入规则名称"}/>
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
                            <UI.Button style={{ marginLeft: 8 }} onClick={that.handleCreate}>新增</UI.Button>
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
                <UI.Modal title={this.state.modalTitle} visible={this.state.modalVisible} onOk={this.handleModalOk} onCancel={this.handleModalCancel} width={600} okText="确定" cancelText="取消">
                    <AlertModalForm refProp={function (ref) { that.state.modalForm = ref; }} initialData={this.state.modalData} />
                </UI.Modal>
            </div>
        );
    }
}

var AlertModalForm = React.forwardRef(function (props, ref) {
    var formRef = UI.Form.useFormInstance();
    React.useImperativeHandle(ref, function () { return formRef; });
    return (
        <UI.Form form={formRef} labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
            <UI.Form.Item name="name" label="规则名称" rules={[{ required: true, message: '请输入规则名称' }]}>
                <UI.Input placeholder="请输入规则名称" />
            </UI.Form.Item>
            <UI.Form.Item name="resource" label="资源类型" rules={[{ required: true, message: '请选择资源类型' }]}>
                <UI.Select placeholder="请选择">
                    <UI.Select.Option value="sms">短信</UI.Select.Option>
                    <UI.Select.Option value="email">邮件</UI.Select.Option>
                    <UI.Select.Option value="storage">存储</UI.Select.Option>
                    <UI.Select.Option value="api_call">API调用</UI.Select.Option>
                </UI.Select>
            </UI.Form.Item>
            <UI.Form.Item name="threshold" label="阈值" rules={[{ required: true, message: '请输入阈值' }]}>
                <UI.InputNumber style={{ width: '100%' }} placeholder="请输入阈值" />
            </UI.Form.Item>
            <UI.Form.Item name="condition" label="触发条件" initialValue="gte">
                <UI.Select>
                    <UI.Select.Option value="gte">>= (大于等于)</UI.Select.Option>
                    <UI.Select.Option value="lte">{"<="} (小于等于)</UI.Select.Option>
                </UI.Select>
            </UI.Form.Item>
            <UI.Form.Item name="channel" label="通知渠道" rules={[{ required: true, message: '请选择通知渠道' }]}>
                <UI.Select placeholder="请选择">
                    <UI.Select.Option value="email">邮件</UI.Select.Option>
                    <UI.Select.Option value="sms">短信</UI.Select.Option>
                    <UI.Select.Option value="webhook">Webhook</UI.Select.Option>
                </UI.Select>
            </UI.Form.Item>
            <UI.Form.Item name="status" label="状态" initialValue={1}>
                <UI.Select>
                    <UI.Select.Option value={1}>启用</UI.Select.Option>
                    <UI.Select.Option value={0}>停用</UI.Select.Option>
                </UI.Select>
            </UI.Form.Item>
        </UI.Form>
    );
});
