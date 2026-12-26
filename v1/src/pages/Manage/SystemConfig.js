import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import moment from "moment";
import { AdminPost } from "../../utils/request";

/**
 * 管理区 · 系统设置 · 系统配置（T6.3 首个真实核心页）
 * 调用后端管理端点 /admin/system/configure/list（AdminBaseApiController 家族，
 * 请求体 {key, bizContent} + HMAC 签名头，见 src/utils/request.js AdminPost）。
 * 管理面开发者凭据从 localStorage（hottol_admin_key / hottol_admin_secret）读取，
 * 未配置时展示「未配置管理密钥」引导态，页面不崩溃。
 */
export default class SystemConfig extends React.Component {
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
        this.getTablePage();
    }

    /**
     * 发起搜索
     * @param params
     */
    MakeSearch = (params) => {
        this.setState({
            searchKey: params
        });
        var that = this;
        setTimeout(function () {
            that.getTablePage(1);
        }, 200);
    }

    /**
     * 获得系统配置分页
     * @param page
     */
    getTablePage = (page = 1) => {
        var that = this;
        var para = {};
        para.pageNumber = page;
        para.pageSize = 15;
        Object.assign(para, that.state.searchKey);
        that.setState({
            tableLoad: true,
            credMissing: false
        });
        AdminPost('admin/system/configure/list', para).then(function (resp) {
            that.setState({
                tableLoad: false
            });
            if (resp.data.code !== 200) {
                UI.message.error(resp.data.msg || '系统配置获取失败');
                return;
            }
            var data = resp.data.data || {};
            that.setState({
                tableData: Array.isArray(data.data) ? data.data : [],
                tablePage: { total: data.total || 0, currPage: page }
            });
        }).catch(function (err) {
            that.setState({
                tableLoad: false
            });
            if (err && err.isAdminCredentialError) {
                // 管理面开发者凭据未配置：展示引导态
                that.setState({
                    credMissing: true
                });
                return;
            }
            UI.message.error('请求失败，请稍后重试');
        });
    }

    render() {
        var that = this;
        var columns = [
            {
                title: 'ID',
                dataIndex: 'id',
                key: 'id',
                width: 90,
                render: function (value) { return <UI.Tag>{value}</UI.Tag>; }
            },
            {
                title: '配置标识',
                dataIndex: 'code',
                key: 'code',
                width: 160
            },
            {
                title: '配置名称',
                dataIndex: 'name',
                key: 'name'
            },
            {
                title: '配置内容',
                dataIndex: 'config',
                key: 'config',
                ellipsis: true
            },
            {
                title: '服务',
                dataIndex: 'service',
                key: 'service',
                width: 140
            },
            {
                title: '版本',
                dataIndex: 'version',
                key: 'version',
                width: 120
            },
            {
                title: '更新时间',
                dataIndex: 'system_version',
                key: 'system_version',
                width: 180,
                render: function (value) {
                    return value ? moment(value).format('YYYY-MM-DD HH:mm:ss') : '-';
                }
            }
        ];
        if (that.state.credMissing) {
            return (
                <div>
                    <PageHeader title="系统配置" subTitle="系统设置 · 管理区" />
                    <div style={{ padding: '48px 0', textAlign: 'center' }}>
                        <UI.Result
                            status="warning"
                            title="未配置管理面开发者密钥"
                            subTitle="管理区接口需要管理面开发者凭据（localStorage: hottol_admin_key / hottol_admin_secret），配置后刷新页面即可加载真实数据。"
                        />
                    </div>
                </div>
            );
        }
        return (
            <div>
                <PageHeader title="系统配置" subTitle="系统设置 · 管理区（调用 /admin/system/configure/list）" />
                <div id="toolbar">
                    <UI.Form onFinish={that.MakeSearch} layout={"inline"}>
                        <UI.Form.Item label={"配置名称"} name={"name__icontains"}>
                            <UI.Input placeholder={"请输入配置名称"}/>
                        </UI.Form.Item>
                        <UI.Form.Item>
                            <UI.Button type={"primary"} htmlType={"submit"}>搜索</UI.Button>
                        </UI.Form.Item>
                    </UI.Form>
                </div>
                <div style={{marginTop:'22px'}}>
                    <UI.Table
                        rowKey="id"
                        dataSource={this.state.tableData}
                        columns={columns}
                        loading={this.state.tableLoad}
                        pagination={<UI.Pagination total={this.state.tablePage.total} defaultCurrent={this.state.tablePage.currPage}/>}
                    />
                </div>
            </div>
        );
    }
}
