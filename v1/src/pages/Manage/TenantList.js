import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { getAdminTenantList, createAdminTenant, updateAdminTenant, deleteAdminTenant } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 租户管理（T6.3）
 * 平台级租户 CRUD，调用后端 /admin/tenant/* 端点（AdminPost）。
 */
export default class TenantList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tablePage: { total: 0, currPage: 1 },
            tableLoad: false,
            searchKey: {},
            credMissing: false,
            modalVisible: false,
            modalTitle: '新增租户',
            modalData: {},
        };
    }

    componentDidMount() {
        this.getTablePage();
    }

    MakeSearch = (params) => {
        this.setState({ searchKey: params });
        var that = this;
        setTimeout(function () {
            that.getTablePage(1);
        }, 200);
    }

    getTablePage = (page = 1) => {
        var that = this;
        var para = { pageNumber: page, pageSize: 15 };
        Object.assign(para, that.state.searchKey);
        that.setState({ tableLoad: true, credMissing: false });
        AdminPost('admin/tenant/list', para).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '租户列表获取失败');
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
        this.setState({
            modalVisible: true,
            modalTitle: '新增租户',
            modalData: {}
        });
    }

    handleEdit = (record) => {
        this.setState({
            modalVisible: true,
            modalTitle: '编辑租户',
            modalData: JSON.parse(JSON.stringify(record))
        });
    }

    handleDelete = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '确认删除',
            content: '确定要删除租户「' + record.tenant_name + '」吗？此操作不可恢复。',
            okType: 'danger',
            onOk: function () {
                AdminPost('admin/tenant/delete', { id: record.id }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('删除成功');
                        that.getTablePage(that.state.tablePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || '删除失败');
                    }
                }).catch(function () {
                    UI.message.error('请求失败');
                });
            }
        });
    }

    handleModalOk = () => {
        var that = this;
        var form = that.state.modalForm;
        if (!form) return;
        form.validateFields().then(function (values) {
            var url = that.state.modalTitle === '新增租户' ? 'admin/tenant/create' : 'admin/tenant/update';
            AdminPost(url, Object.assign({ id: that.state.modalData.id || undefined }, values)).then(function (resp) {
                if (resp.data.code === 200) {
                    UI.message.success(that.state.modalTitle === '新增租户' ? '创建成功' : '更新成功');
                    that.setState({ modalVisible: false, modalForm: null });
                    that.getTablePage(that.state.tablePage.currPage);
                } else {
                    UI.message.error(resp.data.msg || '操作失败');
                }
            }).catch(function () {
                UI.message.error('请求失败');
            });
        }).catch(function () { });
    }

    handleModalCancel = () => {
        this.setState({ modalVisible: false, modalForm: null });
    }

    render() {
        var that = this;
        var columns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '租户名称', dataIndex: 'tenant_name', key: 'tenant_name', width: 160 },
            { title: '租户编码', dataIndex: 'tenant_code', key: 'tenant_code', width: 140 },
            { title: '联系人', dataIndex: 'contact_name', key: 'contact_name', width: 100 },
            { title: '联系电话', dataIndex: 'contact_phone', key: 'contact_phone', width: 130 },
            { title: '状态', dataIndex: 'status', key: 'status', width: 90, render: function (v) { return v === 1 ? <UI.Tag color="success">启用</UI.Tag> : <UI.Tag color="default">停用</UI.Tag>; } },
            { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170, render: function (v) { return v ? moment(v).format('YYYY-MM-DD HH:mm:ss') : '-'; } },
            { title: '操作', key: 'action', width: 140, render: function (record) {
                return (
                    <span>
                        <UI.Button type="link" size="small" onClick={function () { that.handleEdit(record); }}>编辑</UI.Button>
                        <UI.Button type="link" size="small" danger onClick={function () { that.handleDelete(record); }}>删除</UI.Button>
                    </span>
                );
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="租户管理" subTitle="租户管理 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据（localStorage: hottol_admin_key / hottol_admin_secret），配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }

        return (
            <div>
                <PageHeader title="租户管理" subTitle="租户管理 · 管理区（调用 /admin/tenant/list）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"租户名称"} name={"tenant_name__icontains"}>
                            <UI.Input placeholder={"请输入租户名称"}/>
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
                <UI.Modal
                    title={this.state.modalTitle}
                    visible={this.state.modalVisible}
                    onOk={this.handleModalOk}
                    onCancel={this.handleModalCancel}
                    width={600}
                    okText="确定"
                    cancelText="取消"
                >
                    <TenantModalForm
                        initialData={this.state.modalData}
                        onRef={function (form) { that.state.modalForm = form; }}
                    />
                </UI.Modal>
            </div>
        );
    }
}

// 租户表单子组件（受控于父状态）
var TenantModalForm = React.forwardRef(function (props, ref) {
    var formRef = UI.Form.useFormInstance();
    React.useImperativeHandle(ref, function () { return formRef; });
    return (
        <UI.Form form={formRef} labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
            <UI.Form.Item name="tenant_name" label="租户名称" rules={[{ required: true, message: '请输入租户名称' }]}>
                <UI.Input placeholder="请输入租户名称" />
            </UI.Form.Item>
            <UI.Form.Item name="tenant_code" label="租户编码" rules={[{ required: true, message: '请输入租户编码' }]}>
                <UI.Input placeholder="请输入租户编码" />
            </UI.Form.Item>
            <UI.Form.Item name="contact_name" label="联系人">
                <UI.Input placeholder="请输入联系人" />
            </UI.Form.Item>
            <UI.Form.Item name="contact_phone" label="联系电话">
                <UI.Input placeholder="请输入联系电话" />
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
