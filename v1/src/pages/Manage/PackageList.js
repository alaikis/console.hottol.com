import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { getPackageList, createPackage, updatePackage, deletePackage, assignPackage } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 套餐管理（T5.1）
 * 平台套餐 CRUD 与租户分配。
 */
export default class PackageList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tablePage: { total: 0, currPage: 1 },
            tableLoad: false,
            searchKey: {},
            credMissing: false,
            modalVisible: false,
            modalTitle: '新增套餐',
            modalData: {},
            assignVisible: false,
            assignTenantId: null,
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
        AdminPost('admin/package/list', para).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '套餐列表获取失败');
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
        this.setState({ modalVisible: true, modalTitle: '新增套餐', modalData: {} });
    }

    handleEdit = (record) => {
        this.setState({ modalVisible: true, modalTitle: '编辑套餐', modalData: JSON.parse(JSON.stringify(record)) });
    }

    handleDelete = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '确认删除',
            content: '确定要删除套餐「' + record.name + '」吗？',
            okType: 'danger',
            onOk: function () {
                AdminPost('admin/package/delete', { id: record.id }).then(function (resp) {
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

    handleAssign = (record) => {
        this.setState({ assignVisible: true, assignTenantId: record.id, assignName: record.name });
    }

    handleModalOk = () => {
        var that = this;
        var form = that.state.modalForm;
        if (!form) return;
        form.validateFields().then(function (values) {
            var url = that.state.modalTitle === '新增套餐' ? 'admin/package/create' : 'admin/package/update';
            AdminPost(url, Object.assign({ id: that.state.modalData.id || undefined }, values)).then(function (resp) {
                if (resp.data.code === 200) {
                    UI.message.success(that.state.modalTitle === '新增套餐' ? '创建成功' : '更新成功');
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

    handleAssignOk = () => {
        var that = this;
        var form = that.state.assignForm;
        if (!form) return;
        form.validateFields().then(function (values) {
            AdminPost('admin/package/assign', { package_id: that.state.assignTenantId, tenant_id: values.tenant_id }).then(function (resp) {
                if (resp.data.code === 200) {
                    UI.message.success('分配成功');
                    that.setState({ assignVisible: false });
                } else {
                    UI.message.error(resp.data.msg || '分配失败');
                }
            }).catch(function () { UI.message.error('请求失败'); });
        }).catch(function () { });
    }

    render() {
        var that = this;
        var columns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '套餐名称', dataIndex: 'name', key: 'name', width: 150 },
            { title: '套餐编码', dataIndex: 'code', key: 'code', width: 130 },
            { title: '短信配额', dataIndex: 'quota_sms', key: 'quota_sms', width: 100, render: function (v) { return v === -1 ? '无限' : v; } },
            { title: '邮件配额', dataIndex: 'quota_email', key: 'quota_email', width: 100, render: function (v) { return v === -1 ? '无限' : v; } },
            { title: '存储配额', dataIndex: 'quota_storage', key: 'quota_storage', width: 110, render: function (v) { return v === -1 ? '无限' : v + ' GB'; } },
            { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: function (v) { return v === 1 ? <UI.Tag color="success">启用</UI.Tag> : <UI.Tag color="default">停用</UI.Tag>; } },
            { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170, render: function (v) { return v ? moment(v).format('YYYY-MM-DD HH:mm:ss') : '-'; } },
            { title: '操作', key: 'action', width: 160, render: function (record) {
                return (
                    <span>
                        <UI.Button type="link" size="small" onClick={function () { that.handleEdit(record); }}>编辑</UI.Button>
                        <UI.Button type="link" size="small" onClick={function () { that.handleAssign(record); }}>分配</UI.Button>
                        <UI.Button type="link" size="small" danger onClick={function () { that.handleDelete(record); }}>删除</UI.Button>
                    </span>
                );
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="套餐管理" subTitle="套餐管理 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="套餐管理" subTitle="套餐管理 · 管理区（调用 /admin/package/list）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"套餐名称"} name={"name__icontains"}>
                            <UI.Input placeholder={"请输入套餐名称"}/>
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
                    <PackageModalForm refProp={function (ref) { that.state.modalForm = ref; }} initialData={this.state.modalData} />
                </UI.Modal>
                <UI.Modal title={'分配套餐：' + (this.state.assignName || '')} visible={this.state.assignVisible} onOk={this.handleAssignOk} onCancel={function () { that.setState({ assignVisible: false }); }} width={480} okText="确定" cancelText="取消">
                    <UI.Form labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
                        <UI.Form.Item label="目标租户" name="tenant_id" rules={[{ required: true, message: '请选择目标租户' }]}>
                            <UI.Select placeholder="选择租户">
                                <UI.Select.Option value="1">默认租户</UI.Select.Option>
                            </UI.Select>
                        </UI.Form.Item>
                    </UI.Form>
                </UI.Modal>
            </div>
        );
    }
}

var PackageModalForm = React.forwardRef(function (props, ref) {
    var formRef = UI.Form.useFormInstance();
    React.useImperativeHandle(ref, function () { return formRef; });
    return (
        <UI.Form form={formRef} labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
            <UI.Form.Item name="name" label="套餐名称" rules={[{ required: true, message: '请输入套餐名称' }]}>
                <UI.Input placeholder="请输入套餐名称" />
            </UI.Form.Item>
            <UI.Form.Item name="code" label="套餐编码" rules={[{ required: true, message: '请输入套餐编码' }]}>
                <UI.Input placeholder="请输入套餐编码" />
            </UI.Form.Item>
            <UI.Form.Item name="quota_sms" label="短信配额" initialValue={-1}>
                <UI.InputNumber style={{ width: '100%' }} placeholder="-1 表示无限" />
            </UI.Form.Item>
            <UI.Form.Item name="quota_email" label="邮件配额" initialValue={-1}>
                <UI.InputNumber style={{ width: '100%' }} placeholder="-1 表示无限" />
            </UI.Form.Item>
            <UI.Form.Item name="quota_storage" label="存储配额(GB)" initialValue={-1}>
                <UI.InputNumber style={{ width: '100%' }} placeholder="-1 表示无限" />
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
