import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import "./group.css"
import HttpPost from "../../../../utils/request";
import * as load from "../../../../utils/loading"

const { Search, TextArea } = UI.Input;

export default class GrantGroup extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tablePage: { total: 0, currPage: 1 },
            tableLoad: false,
            searchKey: {},
            editShow: false,
            editCurr: null,
        };
        this.formRef = React.createRef();
    }

    componentDidMount() {
        this.getTablePage(1);
    }

    MakeSearch = (keywords) => {
        this.setState({
            searchKey: Object.assign({}, this.state.searchKey, { name__icontains: keywords })
        }, () => {
            this.getTablePage(1);
        });
    }

    handle = (values) => {
        var that = this;
        var payload = Object.assign({}, values);
        if (that.state.editCurr && that.state.editCurr.id) {
            payload.id = that.state.editCurr.id;
        }
        load.Loading();
        HttpPost("grant/group/admin", payload).then(function (resp) {
            load.HasLoaded();
            if (resp && resp.data && resp.data.code === 200) {
                var inner = resp.data.data || {};
                if (inner.code === 200 || inner.GID) {
                    UI.message.success("授权分组信息维护完成");
                    that.setState({
                        editShow: false,
                        editCurr: null,
                    }, function () {
                        that.getTablePage(1);
                    });
                } else {
                    UI.message.warning(inner.msg || "操作失败");
                }
            } else {
                UI.message.error(resp?.data?.msg || "请求失败");
            }
        }).catch(function (err) {
            load.HasLoaded();
            UI.message.error("请求失败: " + (err?.message || '未知错误'));
        });
    }

    getTablePage = (page, pageSize = 20) => {
        var that = this;
        var para = {
            pageNumber: page,
            pageSize: pageSize,
        };
        if (that.state.searchKey && Object.keys(that.state.searchKey).length > 0) {
            Object.assign(para, that.state.searchKey);
        }
        that.setState({
            tableLoad: true
        });
        HttpPost('grant/group/list', para).then(function (resp) {
            that.setState({
                tableLoad: false
            });
            if (!resp || !resp.data || !resp.data.data) {
                that.setState({
                    tableData: [],
                    tablePage: { total: 0, currPage: page }
                });
                return;
            }
            var data = resp.data.data;
            var curr = {
                total: data.total || 0,
                currPage: data.currpage || page
            };
            that.setState({
                tableData: Array.isArray(data.data) ? data.data : [],
                tablePage: curr
            });
        }).catch(function () {
            that.setState({
                tableLoad: false,
                tableData: [],
                tablePage: { total: 0, currPage: page }
            });
        });
    }

    openEdit = (row) => {
        this.setState({
            editCurr: row || null,
            editShow: true,
        });
    }

    closeEdit = () => {
        this.setState({
            editShow: false,
            editCurr: null,
        });
    }

    renderForm() {
        var that = this;
        var editCurr = that.state.editCurr;
        var isEdit = editCurr && editCurr.id !== undefined;
        var formKey = isEdit ? 'edit-' + editCurr.id : 'add-new';

        var initialValues = {
            name: '',
            explain: '',
        };
        if (editCurr) {
            initialValues.name = editCurr.name || '';
            initialValues.explain = editCurr.explain || '';
        }

        return (
            <UI.Form
                key={formKey}
                ref={that.formRef}
                labelCol={{ span: 24 }}
                labelAlign="left"
                onFinish={that.handle}
                initialValues={initialValues}
            >
                <UI.Form.Item name="name" label="分组名称" rules={[{ required: true, message: '请输入分组名称' }]}>
                    <UI.Input placeholder="请输入授权分组名称..." />
                </UI.Form.Item>
                <UI.Form.Item name="explain" label="分组说明" rules={[{ required: true, message: '请输入分组说明' }]}>
                    <TextArea placeholder="请输入授权分组介绍..." rows={6} />
                </UI.Form.Item>
                <UI.Form.Item style={{ textAlign: 'right' }}>
                    <UI.Button type="primary" htmlType="submit" shape="round">
                        {isEdit ? '更新分组' : '提交分组'}
                    </UI.Button>
                    <UI.Button style={{ marginLeft: 10 }} onClick={that.closeEdit}>
                        取消
                    </UI.Button>
                </UI.Form.Item>
            </UI.Form>
        );
    }

    render() {
        var that = this;
        var columns = [
            {
                title: 'ID',
                dataIndex: 'id',
                key: 'id',
                width: 80,
            },
            {
                title: '分组名称',
                dataIndex: 'name',
                key: 'name',
            },
            {
                title: '分组说明',
                dataIndex: 'explain',
                key: 'explain',
            },
            {
                title: '分组操作',
                key: 'operation',
                align: 'right',
                width: 160,
                render: function (col, row) {
                    return (
                        <div className="opt">
                            <UI.Button type="link" onClick={() => { that.openEdit(row); }}>编辑</UI.Button>
                        </div>
                    );
                }
            }
        ];

        return (
            <div id="grant-list">
                <PageHeader title="授权分组管理" subTitle="结第三方授权进行分组，以方便不同的应用进行调用" extra={[
                    <UI.Button key="1" type="primary" shape="round" onClick={() => { that.openEdit(null); }}>新增分组</UI.Button>
                ]} />
                <div id="tablecontains">
                    <div id="toolbar">
                        <Search placeholder="请输入授权分组名称关键词..." enterButton="分组搜索" size="large" onSearch={that.MakeSearch} />
                    </div>
                </div>
                <div style={{ marginTop: '22px' }}>
                    <UI.Table
                        rowKey="id"
                        dataSource={that.state.tableData}
                        columns={columns}
                        loading={that.state.tableLoad}
                        pagination={{
                            total: that.state.tablePage.total,
                            current: that.state.tablePage.currPage,
                            defaultPageSize: 20,
                            onChange: that.getTablePage,
                            showSizeChanger: false,
                        }}
                    />
                </div>
                <UI.Modal
                    title={that.state.editCurr && that.state.editCurr.id ? '编辑授权分组' : '新增授权分组'}
                    open={that.state.editShow}
                    onCancel={that.closeEdit}
                    footer={null}
                    destroyOnHidden
                >
                    {that.renderForm()}
                </UI.Modal>
            </div>
        );
    }
}
