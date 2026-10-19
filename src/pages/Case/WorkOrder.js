import React, { Component } from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import { FileTextOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import HttpPost from "../../utils/request";
import * as load from "../../utils/loading";
import "./workorder.css";

const { Table, Tag, Button, Modal, Form, Input, Select, message, Typography } = UI;
const { TextArea } = Input;
const { Title, Text } = Typography;

const WORKORDER_STATUS = {
    pending: { label: '待处理', color: 'orange' },
    processing: { label: '处理中', color: 'blue' },
    resolved: { label: '已解决', color: 'green' },
    closed: { label: '已关闭', color: 'default' }
};

const WORKORDER_CATEGORY = [
    { value: 'technical', label: '技术问题' },
    { value: 'billing', label: '账单问题' },
    { value: 'account', label: '账户问题' },
    { value: 'feature', label: '功能建议' },
    { value: 'other', label: '其他' }
];

export default class WorkOrder extends Component {
    constructor(props) {
        super(props);
        this.state = {
            workorders: [],
            loading: false,
            total: 0,
            currentPage: 1,
            pageSize: 15,
            modalVisible: false,
            detailVisible: false,
            currentOrder: null,
            submitting: false,
            filterStatus: 'all',
            searchKey: ''
        };
    }

    componentDidMount() {
        this.getWorkOrders();
    }

    getWorkOrders = () => {
        const { currentPage, pageSize, filterStatus, searchKey } = this.state;
        this.setState({ loading: true });
        
        const params = {
            pageNumber: currentPage,
            pageSize: pageSize
        };
        if (filterStatus !== 'all') {
            params.status = filterStatus;
        }
        if (searchKey) {
            params.keyword = searchKey;
        }

        HttpPost('case/workorder/list', params)
            .then((res) => {
                if (res.data.code === 200 && res.data.data) {
                    this.setState({
                        workorders: res.data.data.data || [],
                        total: res.data.data.total || 0
                    });
                }
            })
            .catch(() => {
                message.error('获取工单列表失败');
            })
            .finally(() => {
                this.setState({ loading: false });
            });
    };

    handleTableChange = (pagination) => {
        this.setState({ currentPage: pagination.current }, () => {
            this.getWorkOrders();
        });
    };

    handleFilterChange = (value) => {
        this.setState({ filterStatus: value, currentPage: 1 }, () => {
            this.getWorkOrders();
        });
    };

    handleSearch = (value) => {
        this.setState({ searchKey: value, currentPage: 1 }, () => {
            this.getWorkOrders();
        });
    };

    showModal = () => {
        this.setState({ modalVisible: true });
    };

    handleModalClose = () => {
        this.setState({ modalVisible: false });
        this.form.resetFields();
    };

    handleSubmit = () => {
        this.form.validateFields().then((values) => {
            this.setState({ submitting: true });
            load.Loading();
            
            HttpPost('case/workorder/create', values)
                .then((res) => {
                    if (res.data.code === 200) {
                        message.success('工单提交成功');
                        this.setState({ modalVisible: false });
                        this.form.resetFields();
                        this.getWorkOrders();
                    } else {
                        message.error(res.data.msg || '提交失败');
                    }
                })
                .catch(() => {
                    message.error('提交失败，请稍后重试');
                })
                .finally(() => {
                    this.setState({ submitting: false });
                    load.HasLoaded();
                });
        });
    };

    setFormRef = (ref) => {
        this.form = ref;
    };

    showDetail = (record) => {
        this.setState({ detailVisible: true, currentOrder: record });
        this.loadOrderDetail(record.id);
    };

    loadOrderDetail = (id) => {
        HttpPost('case/workorder/detail', { id })
            .then((res) => {
                if (res.data.code === 200 && res.data.data) {
                    this.setState({ currentOrder: res.data.data });
                }
            })
            .catch(() => {});
    };

    handleCloseDetail = () => {
        this.setState({ detailVisible: false, currentOrder: null });
    };

    render() {
        const { workorders, loading, total, currentPage, pageSize, modalVisible, detailVisible, currentOrder, submitting } = this.state;

        const columns = [
            {
                title: '工单编号',
                dataIndex: 'id',
                key: 'id',
                width: 100
            },
            {
                title: '标题',
                dataIndex: 'title',
                key: 'title',
                ellipsis: true,
                render: (text) => <span onClick={() => this.showDetail({ id: text })}>{text}</span>
            },
            {
                title: '分类',
                dataIndex: 'category',
                key: 'category',
                width: 100,
                render: (val) => WORKORDER_CATEGORY.find(c => c.value === val)?.label || val
            },
            {
                title: '状态',
                dataIndex: 'status',
                key: 'status',
                width: 100,
                render: (val) => <Tag color={WORKORDER_STATUS[val]?.color}>{WORKORDER_STATUS[val]?.label || val}</Tag>
            },
            {
                title: '创建时间',
                dataIndex: 'createdAt',
                key: 'createdAt',
                width: 160,
                render: (val) => new Date(val).toLocaleString('zh-CN')
            }
        ];

        return (
            <div className="workorder-page">
                <PageHeader
                    title="工单管理"
                    subTitle="提交和处理您的问题与请求"
                    ghost={false}
                />

                <UI.Card style={{ marginBottom: 16 }}>
                    <div className="workorder-toolbar">
                        <div className="toolbar-left">
                            <Select
                                value={this.state.filterStatus}
                                onChange={this.handleFilterChange}
                                style={{ width: 120 }}
                                options={[
                                    { value: 'all', label: '全部状态' },
                                    ...Object.entries(WORKORDER_STATUS).map(([k, v]) => ({ value: k, label: v.label }))
                                ]}
                            />
                        </div>
                        <div className="toolbar-right">
                            <Input.Search
                                placeholder="搜索工单..."
                                onSearch={this.handleSearch}
                                style={{ width: 200, marginRight: 8 }}
                            />
                            <Button icon={<ReloadOutlined />} onClick={() => this.getWorkOrders()}>刷新</Button>
                            <Button type="primary" icon={<PlusOutlined />} onClick={this.showModal}>新建工单</Button>
                        </div>
                    </div>
                </UI.Card>

                <UI.Card>
                    <Table
                        columns={columns}
                        dataSource={workorders}
                        rowKey="id"
                        loading={loading}
                        onChange={this.handleTableChange}
                        pagination={{
                            current: currentPage,
                            pageSize: pageSize,
                            total: total,
                            showSizeChanger: true,
                            showQuickJumper: true,
                            pageSizeOptions: ['10', '15', '20', '50']
                        }}
                    />
                </UI.Card>

                {/* 新建工单 Modal */}
                <Modal
                    title={<span><FileTextOutlined style={{ marginRight: 8, color: '#667eea' }}/>新建工单</span>}
                    open={modalVisible}
                    onCancel={this.handleModalClose}
                    footer={null}
                    width={600}
                >
                    <Form ref={this.setFormRef} layout="vertical" onFinish={this.handleSubmit}>
                        <Form.Item
                            name="title"
                            label="工单标题"
                            rules={[{ required: true, message: '请输入工单标题' }]}
                        >
                            <Input placeholder="请简要描述您的问题" />
                        </Form.Item>
                        <Form.Item
                            name="category"
                            label="问题分类"
                            rules={[{ required: true, message: '请选择问题分类' }]}
                        >
                            <Select placeholder="请选择问题分类" options={WORKORDER_CATEGORY} />
                        </Form.Item>
                        <Form.Item
                            name="description"
                            label="详细描述"
                            rules={[{ required: true, message: '请输入详细描述' }]}
                        >
                            <TextArea rows={6} placeholder="请详细描述您遇到的问题..." />
                        </Form.Item>
                        <Form.Item>
                            <Button type="primary" htmlType="submit" loading={submitting}>
                                提交工单
                            </Button>
                            <Button style={{ marginLeft: 8 }} onClick={this.handleModalClose}>取消</Button>
                        </Form.Item>
                    </Form>
                </Modal>

                {/* 工单详情 Modal */}
                <Modal
                    title="工单详情"
                    open={detailVisible}
                    onCancel={this.handleCloseDetail}
                    footer={null}
                    width={700}
                >
                    {currentOrder && (
                        <div className="workorder-detail">
                            <div className="detail-header">
                                <Title level={4}>{currentOrder.title}</Title>
                                <Tag color={WORKORDER_STATUS[currentOrder.status]?.color}>
                                    {WORKORDER_STATUS[currentOrder.status]?.label}
                                </Tag>
                            </div>
                            <div className="detail-meta">
                                <Text type="secondary">分类: </Text>
                                <Text>{WORKORDER_CATEGORY.find(c => c.value === currentOrder.category)?.label || currentOrder.category}</Text>
                                <span style={{ marginLeft: 16 }}>
                                    <Text type="secondary">创建时间: </Text>
                                    <Text>{new Date(currentOrder.createdAt).toLocaleString('zh-CN')}</Text>
                                </span>
                            </div>
                            <div className="detail-content">
                                <Text type="secondary">描述: </Text>
                                <div className="detail-desc">{currentOrder.description}</div>
                            </div>
                            {currentOrder.reply && (
                                <div className="detail-reply">
                                    <Text type="secondary">回复: </Text>
                                    <div className="reply-content">{currentOrder.reply}</div>
                                </div>
                            )}
                        </div>
                    )}
                </Modal>
            </div>
        );
    }
}
