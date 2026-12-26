import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { getMemberList, addMember, moveMember, disableMember } from "../../utils/apis";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 成员管理（T6.3）
 * 平台成员账号管理，支持新增、调动部门、启用/停用。
 */
export default class OrgMember extends React.Component {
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
        AdminPost('admin/org/member/list', para).then(function (resp) {
            that.setState({ tableLoad: false });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '成员列表获取失败');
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

    handleDisable = (record) => {
        var that = this;
        var action = record.status === 1 ? '停用' : '启用';
        var newStatus = record.status === 1 ? 0 : 1;
        UI.Modal.confirm({
            title: '确认' + action,
            content: '确定要' + action + '成员「' + record.username + '」吗？',
            onOk: function () {
                AdminPost('admin/org/member/disable', { id: record.id, status: newStatus }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success(action + '成功');
                        that.GetTable(that.state.tablePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || action + '失败');
                    }
                }).catch(function () {
                    UI.message.error('请求失败');
                });
            }
        });
    }

    handleMove = (record) => {
        var that = this;
        UI.Modal.confirm({
            title: '调动部门',
            content: (
                <UI.Form labelCol={{ span: 6 }} wrapperCol={{ span: 16 }}>
                    <UI.Form.Item label="目标部门">
                        <UI.Select placeholder="选择目标部门">
                            <UI.Select.Option value="100">研发部</UI.Select.Option>
                            <UI.Select.Option value="101">产品部</UI.Select.Option>
                            <UI.Select.Option value="102">运营部</UI.Select.Option>
                        </UI.Select>
                    </UI.Form.Item>
                </UI.Form>
            ),
            okText: '确认调动',
            cancelText: '取消',
            onOk: function () {
                AdminPost('admin/org/member/move', { id: record.id, dept_id: '100' }).then(function (resp) {
                    if (resp.data.code === 200) {
                        UI.message.success('调动成功');
                        that.GetTable(that.state.tablePage.currPage);
                    } else {
                        UI.message.error(resp.data.msg || '调动失败');
                    }
                }).catch(function () {
                    UI.message.error('请求失败');
                });
            }
        });
    }

    render() {
        var that = this;
        var columns = [
            { title: 'ID', dataIndex: 'id', key: 'id', width: 80, render: function (v) { return <UI.Tag>{v}</UI.Tag>; } },
            { title: '用户名', dataIndex: 'username', key: 'username', width: 120 },
            { title: '姓名', dataIndex: 'real_name', key: 'real_name', width: 100 },
            { title: '邮箱', dataIndex: 'email', key: 'email', width: 180 },
            { title: '手机号', dataIndex: 'phone', key: 'phone', width: 130 },
            { title: '所属部门', dataIndex: 'dept_name', key: 'dept_name', width: 120 },
            { title: '状态', dataIndex: 'status', key: 'status', width: 80, render: function (v) { return v === 1 ? <UI.Tag color="success">启用</UI.Tag> : <UI.Tag color="default">停用</UI.Tag>; } },
            { title: '创建时间', dataIndex: 'created_at', key: 'created_at', width: 170, render: function (v) { return v ? moment(v).format('YYYY-MM-DD HH:mm:ss') : '-'; } },
            { title: '操作', key: 'action', width: 140, render: function (record) {
                return (
                    <span>
                        <UI.Button type="link" size="small" onClick={function () { that.handleMove(record); }}>调动</UI.Button>
                        <UI.Button type="link" size="small" onClick={function () { that.handleDisable(record); }}>
                            {record.status === 1 ? '停用' : '启用'}
                        </UI.Button>
                    </span>
                );
            }}
        ];

        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="成员管理" subTitle="成员管理 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result status="warning" title="未配置管理面开发者密钥" subTitle="管理区接口需要管理面开发者凭据，配置后刷新页面即可加载真实数据。" />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="成员管理" subTitle="组织架构 · 管理区（调用 /admin/org/member/list）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"用户名"} name={"username__icontains"}>
                            <UI.Input placeholder={"请输入用户名"}/>
                        </UI.Form.Item>
                        <UI.Form.Item label={"姓名"} name={"real_name__icontains"}>
                            <UI.Input placeholder={"请输入姓名"}/>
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
