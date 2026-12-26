import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import { getDeptList, createDept, updateDept, deleteDept } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 部门管理（T6.3）
 * 树形组织架构管理，调用后端 /admin/org/dept/* 端点。
 */
export default class OrgDept extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tableLoad: false,
            credMissing: false,
            modalVisible: false,
            modalTitle: '新增部门',
            modalData: {},
            expandedKeys: [],
            selectedKeys: [],
        };
    }

    componentDidMount() {
        this.GetTable();
    }

    GetTable = () => {
        var that = this;
        that.setState({ tableLoad: true, credMissing: false });
        AdminPost('admin/org/dept/list', { pageSize: 200 }).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '部门列表获取失败');
                return;
            }
            var data = resp.data.data || {};
            var list = Array.isArray(data.data) ? data.data : [];
            that.setState({
                tableData: list,
                expandedKeys: list.map(function (item) { return item.id; })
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
            modalTitle: '新增部门',
            modalData: { parent_id: null }
        });
    }

    handleEdit = (record) => {
        this.setState({
            modalVisible: true,
            modalTitle: '编辑部门',
            modalData: JSON.parse(JSON.stringify(record))
        });
    }

    handleDelete = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '确认删除',
            content: '确定要删除部门「' + record.name + '」吗？下级部门将一并删除。',
            okType: 'danger',
            onOk: function () {
                AdminPost('admin/org/dept/delete', { id: record.id }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('删除成功');
                        that.GetTable();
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
            var url = that.state.modalTitle === '新增部门' ? 'admin/org/dept/create' : 'admin/org/dept/update';
            AdminPost(url, Object.assign({ id: that.state.modalData.id || undefined }, values)).then(function (resp) {
                if (resp.data.code === 200) {
                    UI.message.success(that.state.modalTitle === '新增部门' ? '创建成功' : '更新成功');
                    that.setState({ modalVisible: false });
                    that.GetTable();
                } else {
                    UI.message.error(resp.data.msg || '操作失败');
                }
            }).catch(function () {
                UI.message.error('请求失败');
            });
        }).catch(function () { });
    }

    handleModalCancel = () => {
        this.setState({ modalVisible: false });
    }

    // 构建树形展开 key 列表
    flattenKeys = (list) => {
        var keys = [];
        var walk = function (items) {
            items.forEach(function (item) {
                keys.push(item.id);
                if (item.children && item.children.length > 0) walk(item.children);
            });
        };
        walk(list);
        return keys;
    }

    renderTree = (list) => {
        var that = this;
        return list.map(function (item) {
            var children = item.children && item.children.length > 0
                ? that.renderTree(item.children)
                : null;
            return (
                <UI.Tree.Node title={
                    <span>
                        <span style={{ marginRight: 8 }}>{item.name}</span>
                        <UI.Tag size="small" color="blue">{item.id}</UI.Tag>
                        <UI.Button type="link" size="small" style={{ marginLeft: 8, padding: 0 }} onClick={function () { that.handleEdit(item); }}>编辑</UI.Button>
                        <UI.Button type="link" size="small" danger style={{ marginLeft: 4, padding: 0 }} onClick={function () { that.handleDelete(item); }}>删除</UI.Button>
                    </span>
                } key={item.id} treeKey={item.id}>
                    {children}
                </UI.Tree.Node>
            );
        });
    }

    render() {
        var that = this;
        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="部门管理" subTitle="部门管理 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="部门管理" subTitle="组织架构 · 管理区（调用 /admin/org/dept/list）" />
                <div style={{ marginBottom: 16 }}>
                    <UI.Button type="primary" onClick={that.handleCreate}>新增部门</UI.Button>
                </div>
                <UI.Tree
                    treeData={that.state.tableData}
                    expandedKeys={that.state.expandedKeys}
                    showLine
                    loadData={() => Promise.resolve()}
                >
                    {that.renderTree(that.state.tableData)}
                </UI.Tree>
                <UI.Modal
                    title={this.state.modalTitle}
                    visible={this.state.modalVisible}
                    onOk={this.handleModalOk}
                    onCancel={this.handleModalCancel}
                    width={560}
                    okText="确定"
                    cancelText="取消"
                >
                    <DeptModalForm refProp={function (ref) { that.state.modalForm = ref; }} initialData={this.state.modalData} departments={this.state.tableData} />
                </UI.Modal>
            </div>
        );
    }
}

// 部门表单（用 refs 暴露 validateFields）
var DeptModalForm = React.forwardRef(function (props, ref) {
    var formRef = UI.Form.useFormInstance();
    React.useImperativeHandle(ref, function () { return formRef; });
    return (
        <UI.Form form={formRef} labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
            <UI.Form.Item name="name" label="部门名称" rules={[{ required: true, message: '请输入部门名称' }]}>
                <UI.Input placeholder="请输入部门名称" />
            </UI.Form.Item>
            <UI.Form.Item name="parent_id" label="上级部门">
                <UI.Select placeholder="顶级部门" allowClear>
                    {props.departments.map(function (d) {
                        return <UI.Select.Option key={d.id} value={d.id}>{d.name}</UI.Select.Option>;
                    })}
                </UI.Select>
            </UI.Form.Item>
            <UI.Form.Item name="sort" label="排序" initialValue={0}>
                <UI.InputNumber min={0} style={{ width: '100%' }} />
            </UI.Form.Item>
        </UI.Form>
    );
});
