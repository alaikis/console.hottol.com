import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { getDeveloperAppList, createDeveloperApp, rotateDeveloperSecret, setDeveloperRateLimit } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 开发者应用管理（T2.3）
 * 平台级 OAuth2 应用管理：密钥轮转、限流配置。
 */
export default class DeveloperList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tablePage: { total: 0, currPage: 1 },
            tableLoad: false,
            searchKey: {},
            credMissing: false,
            modalVisible: false,
            modalTitle: '新增应用',
            modalData: {},
            rotateVisible: false,
            rotateRecord: null,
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
        AdminPost('admin/developer/app/list', para).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '应用列表获取失败');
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
        this.setState({ modalVisible: true, modalTitle: '新增应用', modalData: {} });
    }

    handleEdit = (record) => {
        this.setState({ modalVisible: true, modalTitle: '编辑应用', modalData: JSON.parse(JSON.stringify(record)) });
    }

    handleRotate = (record) => {
        var that = this;
        that.setState({ rotateVisible: true, rotateRecord: record });
    }

    handleRotateOk = () => {
        var that = this;
        var record = that.state.rotateRecord;
        if (!record) return;
        AdminPost('admin/developer/app/rotate', { app_id: record.id }).then(function (resp) {
            if (resp.data.code === 200) {
                UI.message.success('密钥轮转成功，新密钥已生成');
                that.setState({ rotateVisible: false, rotateRecord: null });
                that.GetTable(that.state.tablePage.currPage);
            } else {
                UI.message.error(resp.data.msg || '轮转失败');
            }
        }).catch(function () { UI.message.error('请求失败'); });
    }

    handleSetRateLimit = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '设置限流',
            content: (
                <UI.Form labelCol={{ span: 8 }} wrapperCol={{ span: 14 }}>
                    <UI.Form.Item label="QPM">
                        <UI.InputNumber style={{ width: '100%' }} defaultValue={record.rate_limit || 60} min={1} max={10000} />
                    </UI.Form.Item>
                </UI.Form>
            ),
            okText: '确认',
            cancelText: '取消',
            onOk: function () {
                AdminPost('admin/developer/app/rate_limit', { app_id: record.id, rate_limit: record.rate_limit }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('限流设置成功');
                        that.GetTable(that.state.tablePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || '设置失败');
                    }
                }).catch(function () { UI.message.error('请求失败'); });
            }
        });
    }

    handleModalOk = () => {
        var that = this;
        var form = that.state.modalForm;
        if (!form) return;
        form.validateFields().then(function (values) {
            var url = that.state.modalTitle === '新增应用' ? 'admin/developer/app/create' : 'admin/developer/app/update';
            AdminPost(url, Object.assign({ id: that.state.modalData.id || undefined }, values)).then(function (resp) {
                if (resp.data.code === 200) {
                    UI.message.success(that.state.modalTitle === '新增应用' ? '创建成功' : '更新成功');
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
            { title: '应用名称', dataIndex: 'name', key: 'name', width: 160 },
            { title: 'AppKey', dataIndex: 'app_key', key: 'app_key', width: 180, render: function (v) { return <UI.Typography.Text copyable>{v}</UI.Typography.Text>; } },
            { title: '归属租户', dataIndex: 'tenant_name', key: 'tenant_name', width: 140 },
            { title: '限流(QPM)', dataIndex: 'rate_limit', key: 'rate_limit', width: 100 },
            { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: function (v) { return v === 1 ? <UI.Tag color="success">启用</UI.Tag> : <UI.Tag color="default">停用</UI.Tag>; } },
            { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170, render: function (v) { return v ? moment(v).format('YYYY-MM-DD HH:mm:ss') : '-'; } },
            { title: '操作', key: 'action', width: 180, render: function (record) {
                return (
                    <span>
                        <UI.Button type="link" size="small" onClick={function () { that.handleEdit(record); }}>编辑</UI.Button>
                        <UI.Button type="link" size="small" onClick={function () { that.handleRotate(record); }}>轮转密钥</UI.Button>
                        <UI.Button type="link" size="small" onClick={function () { that.handleSetRateLimit(record); }}>限流</UI.Button>
                    </span>
                );
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="开发者应用" subTitle="开发者应用 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="开发者应用" subTitle="开放平台 · 管理区（调用 /admin/developer/app/list）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"应用名称"} name={"name__icontains"}>
                            <UI.Input placeholder={"请输入应用名称"}/>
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
                    <DevModalForm refProp={function (ref) { that.state.modalForm = ref; }} initialData={this.state.modalData} />
                </UI.Modal>
                <UI.Modal title="轮转密钥" visible={this.state.rotateVisible} onOk={this.handleRotateOk} onCancel={function () { that.setState({ rotateVisible: false }); }} width={480} okText="确认轮转" cancelText="取消">
                    <div style={{ padding: '16px 0' }}>
                        <UI.Alert
                            message={"确认轮转应用「" + (that.state.rotateRecord ? that.state.rotateRecord.name : '') + "」的密钥？"}
                            description="轮转后将生成新的 AppSecret，旧密钥立即失效。请通知应用方及时更新配置。"
                            type="warning"
                            showIcon
                        />
                    </div>
                </UI.Modal>
            </div>
        );
    }
}

var DevModalForm = React.forwardRef(function (props, ref) {
    var formRef = UI.Form.useFormInstance();
    React.useImperativeHandle(ref, function () { return formRef; });
    return (
        <UI.Form form={formRef} labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
            <UI.Form.Item name="name" label="应用名称" rules={[{ required: true, message: '请输入应用名称' }]}>
                <UI.Input placeholder="请输入应用名称" />
            </UI.Form.Item>
            <UI.Form.Item name="tenant_id" label="归属租户" rules={[{ required: true, message: '请选择归属租户' }]}>
                <UI.Select placeholder="请选择租户">
                    <UI.Select.Option value="1">默认租户</UI.Select.Option>
                </UI.Select>
            </UI.Form.Item>
            <UI.Form.Item name="redirect_uri" label="回调地址">
                <UI.Input placeholder="https://example.com/callback" />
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
