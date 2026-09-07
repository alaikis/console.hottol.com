import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';
import { UserOutlined, BuildOutlined, SafetyOutlined } from '@ant-design/icons';
import HttpPost,{UploadProps} from "../../../utils/request";
import * as load from "../../../utils/loading"
import "./merchant.css"

const {Option} = UI.Select;

export default class Merchant extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            user: {},
            merchant: {},
            userLoading: false,
            merchantLoading: false,
            passwordLoading: false,
        };
    }

    componentDidMount() {
        this.getUser();
        this.getMerchant();
    }

    getUser = () => {
        this.setState({ userLoading: true });
        HttpPost("system/user/current")
            .then((res) => {
                if (res.data.code === 200 && res.data.data) {
                    this.setState({ user: res.data.data });
                }
            })
            .finally(() => {
                this.setState({ userLoading: false });
            });
    };

    getMerchant = () => {
        this.setState({ merchantLoading: true });
        HttpPost("merchant/information")
            .then((res) => {
                if (res.data.code === 200 && res.data.data) {
                    this.setState({ merchant: res.data.data });
                }
            })
            .finally(() => {
                this.setState({ merchantLoading: false });
            });
    };

    handleMerchantSubmit = (values) => {
        load.Loading();
        HttpPost("merchant/update", values)
            .then((resp) => {
                load.HasLoaded();
                if (resp.data.code === 200) {
                    UI.message.success("企业信息更新成功");
                    this.getMerchant();
                } else {
                    UI.message.error(resp.data.msg || "企业信息更新失败");
                }
            })
            .catch(() => {
                load.HasLoaded();
                UI.message.error("请求失败，请稍后重试");
            });
    };

    handlePasswordSubmit = (values) => {
        this.setState({ passwordLoading: true });
        HttpPost("system/user/password", {
            oldPassword: values.oldPassword,
            newPassword: values.newPassword,
        })
            .then((res) => {
                if (res.data.code === 200) {
                    UI.message.success("密码修改成功，请使用新密码登录");
                    this.setState({ passwordValues: {} });
                } else {
                    UI.message.error(resp.data.msg || "密码修改失败");
                }
            })
            .catch(() => {
                UI.message.error("请求失败，请稍后重试");
            })
            .finally(() => {
                this.setState({ passwordLoading: false });
            });
    };

    render() {
        const { user, merchant, userLoading, merchantLoading, passwordLoading } = this.state;
        const isBusiness = merchant.userType === "business" || merchant.userType === "bussniess";

        return (
            <div className="profile-page">
                <PageHeader
                    title="个人中心"
                    subTitle="管理您的账户基本信息、企业资料和登录安全"
                />

                <UI.Row gutter={[20, 20]}>
                    {/* Left: Basic Info */}
                    <UI.Col xs={24} lg={12}>
                        <UI.Card
                            title={
                                <span style={{ fontSize: 15, fontWeight: 600 }}>
                                    <UserOutlined style={{ marginRight: 8, color: '#667eea' }} />
                                    基本信息
                                </span>
                            }
                            loading={userLoading}
                        >
                            <UI.Descriptions column={1} size="small" bordered>
                                <UI.Descriptions.Item label="用户昵称">{user.nickName || '-'}</UI.Descriptions.Item>
                                <UI.Descriptions.Item label="登录邮箱">{user.email || '-'}</UI.Descriptions.Item>
                                <UI.Descriptions.Item label="手机号码">{user.mobile || '-'}</UI.Descriptions.Item>
                                <UI.Descriptions.Item label="用户组别">{user.group?.name || '-'}</UI.Descriptions.Item>
                                <UI.Descriptions.Item label="账户类型">{user.superUser ? '超级管理员' : '普通用户'}</UI.Descriptions.Item>
                            </UI.Descriptions>
                        </UI.Card>

                        <UI.Card
                            title={
                                <span style={{ fontSize: 15, fontWeight: 600, marginTop: 20, display: 'block' }}>
                                    <BuildOutlined style={{ marginRight: 8, color: '#667eea' }} />
                                    企业资料
                                </span>
                            }
                            loading={merchantLoading}
                        >
                            <UI.Form
                                onFinish={this.handleMerchantSubmit}
                                labelCol={{ span: 24 }}
                                labelAlign="left"
                                initialValues={{
                                    name: merchant.name || '',
                                    contract: merchant.contract || '',
                                    taxNumber: merchant.taxNumber || '',
                                    userType: merchant.userType || '',
                                }}
                            >
                                <UI.Form.Item label="公司名称" name="name" rules={[{ required: true, message: '请输入公司名称' }]}>
                                    <UI.Input placeholder="请输入公司名称" />
                                </UI.Form.Item>
                                <UI.Form.Item label="联系人" name="contract" rules={[{ required: true, message: '请输入联系人' }]}>
                                    <UI.Input placeholder="请输入联系人姓名" />
                                </UI.Form.Item>
                                <UI.Form.Item label="纳税人识别号" name="taxNumber">
                                    <UI.Input placeholder="请输入纳税人识别号" />
                                </UI.Form.Item>
                                <UI.Form.Item label="账户类型">
                                    <span>{isBusiness ? '企业账户' : '个人账户'}</span>
                                </UI.Form.Item>
                                <UI.Form.Item style={{ textAlign: 'right' }}>
                                    <UI.Button type="primary" htmlType="submit" loading={merchantLoading}>
                                        保存企业信息
                                    </UI.Button>
                                </UI.Form.Item>
                            </UI.Form>
                        </UI.Card>
                    </UI.Col>

                    {/* Right: Security */}
                    <UI.Col xs={24} lg={12}>
                        <UI.Card
                            title={
                                <span style={{ fontSize: 15, fontWeight: 600 }}>
                                    <SafetyOutlined style={{ marginRight: 8, color: '#667eea' }} />
                                    安全管理
                                </span>
                            }
                        >
                            <UI.Form
                                onFinish={this.handlePasswordSubmit}
                                labelCol={{ span: 24 }}
                                labelAlign="left"
                            >
                                <UI.Form.Item
                                    label="当前密码"
                                    name="oldPassword"
                                    rules={[{ required: true, message: '请输入当前密码' }]}
                                >
                                    <UI.Input.Password placeholder="请输入当前密码" />
                                </UI.Form.Item>
                                <UI.Form.Item
                                    label="新密码"
                                    name="newPassword"
                                    rules={[
                                        { required: true, message: '请输入新密码' },
                                        { min: 6, message: '密码长度不能少于6位' },
                                    ]}
                                >
                                    <UI.Input.Password placeholder="请输入新密码" />
                                </UI.Form.Item>
                                <UI.Form.Item
                                    label="确认新密码"
                                    name="confirmPassword"
                                    dependencies={['newPassword']}
                                    rules={[
                                        { required: true, message: '请确认新密码' },
                                        ({ getFieldValue }) => ({
                                            validator(_, value) {
                                                if (!value || getFieldValue('newPassword') === value) {
                                                    return Promise.resolve();
                                                }
                                                return Promise.reject(new Error('两次输入的密码不一致'));
                                            },
                                        }),
                                    ]}
                                >
                                    <UI.Input.Password placeholder="请再次输入新密码" />
                                </UI.Form.Item>
                                <UI.Form.Item style={{ textAlign: 'right' }}>
                                    <UI.Button type="primary" htmlType="submit" loading={passwordLoading}>
                                        修改密码
                                    </UI.Button>
                                </UI.Form.Item>
                            </UI.Form>
                        </UI.Card>
                    </UI.Col>
                </UI.Row>
            </div>
        );
    }
}
