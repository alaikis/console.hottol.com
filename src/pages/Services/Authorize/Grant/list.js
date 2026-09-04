import React from "react";
import * as UI from 'antd'
import { PageHeader } from '@ant-design/pro-layout'
import "./group.css"
import HttpPost from "../../../../utils/request";
import { Loading, HasLoaded } from '../../../../utils/loading'
import {DateFormat} from "../../../../utils/tools"
import GrantFormModal from "./GrantFormModal";
import apis from "../../../../utils/apis";

const {Search} = UI.Input;

export default class GrantList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            tableData: [],
            tablePage: {total: 0, currPage: 1},
            tableLoad: false,
            searchKey: {},
            formOpen: false,
            editData: null
        };
    }

    componentDidMount() {
        this.getTablePage(1);
    }

    handleSearch = (keywords) => {
        this.setState({
            searchKey: {name__icontains: keywords}
        });
        this.getTablePage(1);
    }

    getTablePage = (page, pageSize = 20) => {
        let para = {};
        para.pageNumber = page;
        para.pageSize = pageSize;
        Object.assign(para, this.state.searchKey);
        
        this.setState({ tableLoad: true });
        
        HttpPost('grant/authorize/list', para).then((resp) => {
            this.setState({ tableLoad: false });
            
            if (resp && resp.data && resp.data.code === 200) {
                var data = resp.data.data || {total: 0, data: [], currpage: page};
                this.setState({
                    tableData: Array.isArray(data.data) ? data.data : [],
                    tablePage: {
                        total: data.total || 0,
                        currPage: data.currpage || page
                    }
                });
            } else {
                this.setState({
                    tableData: [],
                    tablePage: {total: 0, currPage: page}
                });
            }
        }).catch(() => {
            this.setState({
                tableLoad: false,
                tableData: [],
                tablePage: {total: 0, currPage: page}
            });
        });
    }

    handleAdd = () => {
        this.setState({
            formOpen: true,
            editData: null
        });
    }

    handleEdit = (row) => {
        let editRow = JSON.parse(JSON.stringify(row));
        if (editRow.property) {
            try {
                const property = JSON.parse(editRow.property);
                delete editRow.property;
                Object.assign(editRow, property);
            } catch (e) {
                console.error('解析property失败', e);
            }
        }
        this.setState({
            formOpen: true,
            editData: editRow
        });
    }

    handleSuccess = () => {
        this.getTablePage(this.state.tablePage.currPage);
    }

    handleReauthorize = (row) => {
        Loading();
        apis.makeOauth(row.id).then((resp) => {
            HasLoaded();
            if (resp.data.code === 200 && resp.data.data.url) {
                const newWindow = window.open(resp.data.data.url, '_blank');
                if (newWindow) {
                    newWindow.opener = null;
                    newWindow.blur();
                }
            } else {
                UI.message.error("发起OAuth2.0重新授权失败");
            }
        }).catch(() => {
            HasLoaded();
            UI.message.error("请求失败");
        });
    }

    render() {
        let that = this;
        
        const columns = [
            {
                title: 'ID',
                dataIndex: 'id',
                key: 'id',
                width: 80
            },
            {
                title: '授权名称',
                dataIndex: 'name',
                key: 'name',
                width: 200
            },
            {
                title: '授权渠道',
                key: 'grant_name',
                width: 150,
                render: (record) => {
                    return record.grant && record.grant.name ? record.grant.name : "无";
                }
            },
            {
                title: '渠道分组',
                key: 'group_name',
                width: 150,
                render: (record) => {
                    return record.group && record.group.name ? record.group.name : "无";
                }
            },
            {
                title: '系统分类',
                key: 'system_group',
                width: 150,
                render: (record) => {
                    return record.grant && record.grant.systemGroup ? record.grant.systemGroup.name : "无";
                }
            },
            {
                title: '创建时间',
                dataIndex: 'createAt',
                key: 'createAt',
                width: 180,
                render: (value) => {
                    return <span>{DateFormat(value)}</span>;
                }
            },
            {
                title: '操作',
                key: 'action',
                align: 'right',
                fixed: 'right',
                width: 180,
                render: (record) => {
                    return (
                        <div className="opt">
                            <UI.Button 
                                type="link" 
                                onClick={() => that.handleEdit(record)}
                            >
                                编辑
                            </UI.Button>
                            {record.grant && record.grant.oauth && (
                                <UI.Button 
                                    type="link" 
                                    onClick={() => that.handleReauthorize(record)}
                                >
                                    重新授权
                                </UI.Button>
                            )}
                        </div>
                    );
                }
            }
        ];

        return (
            <div id="grantApp">
                <PageHeader
                    title="授权集中管理"
                    subTitle="授权集中化分组管理，可通过管理中心统一授权，也可通过API管理授权以方便多系统管理"
                    extra={[
                        <UI.Button 
                            key="add" 
                            type="primary" 
                            shape="round" 
                            onClick={that.handleAdd}
                        >
                            新增授权
                        </UI.Button>
                    ]}
                />
                
                <div id="tablecontains">
                    <div id="toolbar">
                        <Search 
                            placeholder="请输入授权名称关键词..." 
                            enterButton="搜索" 
                            size="large" 
                            onSearch={that.handleSearch}
                        />
                    </div>
                </div>
                
                <div style={{marginTop: '22px'}}>
                    <UI.Table
                        rowKey="id"
                        dataSource={that.state.tableData}
                        columns={columns}
                        loading={that.state.tableLoad}
                        pagination={{
                            total: that.state.tablePage.total,
                            defaultPageSize: 20,
                            defaultCurrent: that.state.tablePage.currPage,
                            onChange: that.getTablePage
                        }}
                        scroll={{x: 1200}}
                    />
                </div>

                <GrantFormModal
                    open={that.state.formOpen}
                    editData={that.state.editData}
                    onClose={() => {
                        that.setState({ formOpen: false, editData: null });
                    }}
                    onSuccess={that.handleSuccess}
                />
            </div>
        );
    }
}
