import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import { getRoleList, createRole, updateRole, deleteRole, getPermissionList, bindRolePermission } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 角色权限管理（T2.4）
 * 角色 CRUD + 权限分配。
 */
export default class RbacList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            roleData: [],
            rolePage: { total: 0, currPage: 1 },
            roleLoad: false,
            permData: [],
            credMissing: false,
            modalVisible: false,
            modalTitle: '新增角色',
            modalData: {},
            bindVisible: false,
            bindRole: null,
            bindChecked: [],
        };
    }

    componentDidMount() {
        this.GetRoleTable();
        this.GetPermList();
    }

    MakeSearch = (params) => {
        this.setState({ roleSearchKey: params });
        var that = this;
        setTimeout(function () {
            that.GetRoleTable(1);
        }, 200);
    }

    GetRoleTable = (page = 1) => {
        var that = this;
        var para = { pageNumber: page, pageSize: 15 };
        if (that.state.roleSearchKey) Object.assign(para, that.state.roleSearchKey);
        that.setState({ roleLoad: true, credMissing: false });
        AdminPost('admin/rbac/role/list', para).then(function (resp) {
            that.setState({ roleLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '角色列表获取失败');
                return;
            }
            var data = resp.data.data || {};
            that.setState({
                roleData: Array.isArray(data.data) ? data.data : [],
                rolePage: { total: data.total || 0, currPage: page }
            });
        }).catch(function (err) {
            that.setState({ roleLoad: false });
            if (err && err.isAdminCredentialError) {
                that.setState({ credMissing: true });
                return;
            }
            UI.message.error('请求失败，请稍后重试');
        });
    }

    GetPermList = () => {
        var that = this;
        AdminPost('admin/rbac/permission/list', { pageSize: 500 }).then(function (resp) {
            if (resp.data.code === 200) {
                var data = resp.data.data || {};
                that.setState({ permData: Array.isArray(data.data) ? data.data : [] });
            }
        }).catch(function () { });
    }

    handleCreate = () => {
        this.setState({ modalVisible: true, modalTitle: '新增角色', modalData: {} });
    }

    handleEdit = (record) => {
        this.setState({ modalVisible: true, modalTitle: '编辑角色', modalData: JSON.parse(JSON.stringify(record)) });
    }

    handleDelete = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '确认删除',
            content: '确定要删除角色「' + record.name + '」吗？关联用户将失去该角色权限。',
            okType: 'danger',
            onOk: function () {
                AdminPost('admin/rbac/role/delete', { id: record.id }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('删除成功');
                        that.GetRoleTable(that.state.rolePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || '删除失败');
                    }
                }).catch(function () { UI.message.error('请求失败'); });
            }
        });
    }

    handleBind = (record) => {
        this.setState({ bindVisible: true, bindRole: record, bindChecked: record.permission_ids || [] });
    }

    handleBindOk = () => {
        var that = this;
        AdminPost('admin/rbac/role/permission/bind', {
            role_id: that.state.bindRole.id,
            permission_ids: that.state.bindChecked
        }).then(function (resp) {
            if (resp.data.code === 200) {
                UI.message.success('权限绑定成功');
                that.setState({ bindVisible: false, bindRole: null });
                that.GetRoleTable(that.state.rolePage.currPage);
            } else {
                UI.message.error(resp.data.msg || '绑定失败');
            }
        }).catch(function () { UI.message.error('请求失败'); });
    }

    handleModalOk = () => {
        var that = this;
        var form = that.state.modalForm;
        if (!form) return;
        form.validateFields().then(function (values) {
            var url = that.state.modalTitle === '新增角色' ? 'admin/rbac/role/create' : 'admin/rbac/role/update';
            AdminPost(url, Object.assign({ id: that.state.modalData.id || undefined }, values)).then(function (resp) {
                if (resp.data.code === 200) {
                    UI.message.success(that.state.modalTitle === '新增角色' ? '创建成功' : '更新成功');
                    that.setState({ modalVisible: false });
                    that.GetRoleTable(that.state.rolePage.currPage);
                } else {
                    UI.message.error(resp.data.msg || '操作失败');
                }
            }).catch(function () { UI.message.error('请求失败'); });
        }).catch(function () { });
    }

    handleModalCancel = () => {
        this.setState({ modalVisible: false });
    }

    handlePermCheck = (e) => {
        var checked = [...this.state.bindChecked];
        var val = Number(e.target.value);
        var idx = checked.indexOf(val);
        if (idx >= 0) {
            checked.splice(idx, 1);
        } else {
            checked.push(val);
        }
        this.setState({ bindChecked: checked });
    }

    render() {
        var that = this;
        var roleColumns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '角色名称', dataIndex: 'name', key: 'name', width: 160 },
            { title: '角色编码', dataIndex: 'code', key: 'code', width: 140 },
            { title: '描述', dataIndex: 'description', key: 'description', ellipsis: true },
            { title: '权限数量', dataIndex: 'permission_count', key: 'permission_count', width: 100 },
            { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170 },
            { title: '操作', key: 'action', width: 160, render: function (record) {
                return (
                    <span>
                        <UI.Button type="link" size="small" onClick={function () { that.handleEdit(record); }}>编辑</UI.Button>
                        <UI.Button type="link" size="small" onClick={function () { that.handleBind(record); }}>权限</UI.Button>
                        <UI.Button type="link" size="small" danger onClick={function () { that.handleDelete(record); }}>删除</UI.Button>
                    </span>
                );
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="角色权限" subTitle="角色权限 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="角色权限" subTitle="开放平台 · 管理区（调用 /admin/rbac/*）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"角色名称"} name={"name__icontains"}>
                            <UI.Input placeholder={"请输入角色名称"}/>
                        </UI.Form.Item>
                        <UI.Form.Item>
                            <UI.Button type={"primary"} htmlType={"submit"}>搜索</UI.Button>
                            <UI.Button style={{ marginLeft: 8 }} onClick={that.handleCreate}>新增角色</UI.Button>
                        </UI.Form.Item>
                    </UI.Form>
                </div>
                <div style={{ marginTop: '22px' }}>
                    <UI.Table
                        rowKey="id"
                        dataSource={this.state.roleData}
                        columns={roleColumns}
                        loading={this.state.roleLoad}
                        pagination={<UI.Pagination total={this.state.rolePage.total} defaultCurrent={this.state.rolePage.currPage} showSizeChanger />}
                    />
                </div>
                <UI.Modal title={this.state.modalTitle} visible={this.state.modalVisible} onOk={this.handleModalOk} onCancel={this.handleModalCancel} width={560} okText="确定" cancelText="取消">
                    <RoleModalForm refProp={function (ref) { that.state.modalForm = ref; }} initialData={this.state.modalData} />
                </UI.Modal>
                <UI.Modal title={"权限配置：「" + (that.state.bindRole ? that.state.bindRole.name : '') + "」"} visible={this.state.bindVisible} onOk={this.handleBindOk} onCancel={function () { that.setState({ bindVisible: false, bindRole: null }); }} width={520} okText="保存" cancelText="取消">
                    <div style={{ maxHeight: 400, overflow: 'auto' }}>
                        {this.state.permData.map(function (perm) {
                            return (
                                <UI.Checkbox
                                    key={perm.id}
                                    value={perm.id}
                                    checked={that.state.bindChecked.indexOf(perm.id) >= 0}
                                    onChange={that.handlePermCheck}
                                    style={{ display: 'block', padding: '4px 0' }}
                                >
                                    <span style={{ marginRight: 8 }}>{perm.name}</span>
                                    <UI.Tag color="default" style={{ fontSize: 11 }}>{perm.code}</UI.Tag>
                                </UI.Checkbox>
                            );
                        })}
                    </div>
                </UI.Modal>
            </div>
        );
    }
}

var RoleModalForm = React.forwardRef(function (props, ref) {
    var formRef = UI.Form.useFormInstance();
    React.useImperativeHandle(ref, function () { return formRef; });
    return (
        <UI.Form form={formRef} labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
            <UI.Form.Item name="name" label="角色名称" rules={[{ required: true, message: '请输入角色名称' }]}>
                <UI.Input placeholder="请输入角色名称" />
            </UI.Form.Item>
            <UI.Form.Item name="code" label="角色编码" rules={[{ required: true, message: '请输入角色编码' }]}>
                <UI.Input placeholder="请输入角色编码" />
            </UI.Form.Item>
            <UI.Form.Item name="description" label="描述">
                <UI.Input.TextArea rows={3} placeholder="请输入角色描述" />
            </UI.Form.Item>
        </UI.Form>
    );
});
