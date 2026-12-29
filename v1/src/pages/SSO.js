import React, { Component } from "react";
import HttpPost, { BaseUrl, decodeJwtClaims, getClaimTenantId, clearSsoRedirectGuard } from "../utils/request";
import { SSO_CONFIG, appendSsoCode } from "../utils/ssoConfig";
import SlideCaptcha from "../components/Verify/SlideCaptcha";
import * as UI from "antd";
import "./sso.css";

const { Spin, Result, Button, Typography, Space, Card, Input, Form } = UI;
const Title = Typography.Title;
const Text = Typography.Text;

export default class SSO extends Component {
    constructor(props) {
        super(props);
        // I-11：code 在构造函数同步解析一次（window.location.search 构造时可用），
        // 避免 handleExchange 重复 new URLSearchParams；后续只读 this.state.code
        var initialCode = new URLSearchParams(window.location.search).get("code") || "";
        this.state = {
            status: "loading",
            message: "",
            description: "",
            redirectUrl: "/",
            countdown: 3,
            verifyType: "none",
            verifyRequired: false,
            captchaValue: "",
            captchaLoading: false,
            code: initialCode,
        };
    }

    componentDidMount() {
        var that = this;
        var params = new URLSearchParams(window.location.search);
        var verifyType = params.get("verify_type") || "none";
        var redirectUrl = params.get("redirectUrl") || "/";

        // I-11：code 已在构造函数同步解析进 state，此处仅同步 verify_type/redirectUrl
        that.setState({ verifyType: verifyType, redirectUrl: redirectUrl, verifyRequired: true });

        if (verifyType === "none") {
            that.handleExchange();
        } else {
            that.setState({
                status: "loading",
                message: "安全验证",
                description: verifyType === "slide" ? "请完成滑动拼图验证" : "请输入验证码",
            });
        }
    }

    componentWillUnmount() {
        if (this.redirectTimer) {
            clearTimeout(this.redirectTimer);
            this.redirectTimer = null;
        }
    }

    handleExchange = () => {
        var that = this;
        // I-11：code 已在 componentDidMount 解析到 state，此处不再重复 new URLSearchParams
        var code = that.state.code;
        var redirectUrl = that.state.redirectUrl || "/";

        if (localStorage.getItem('appToken')) {
            // 早退分支（已登录）同样补带 code，避免外部系统回跳丢参
            window.location.href = appendSsoCode(redirectUrl, code);
            return;
        }

        if (!code) {
            try {
                localStorage.removeItem("sso_redirect_guard");
            } catch (e) {}
            var target = SSO_CONFIG.GRAPH_URL;
            var sep = target.indexOf("?") === -1 ? "?" : "&";
            window.location.replace(target + sep + "redirectUrl=" + encodeURIComponent(redirectUrl));
            return;
        }

        HttpPost("graph/auth/getjwt", { code: code })
            .then((res) => {
                if (res.data.code === 200 && res.data.data) {
                    localStorage.setItem("appToken", res.data.data);
                    clearSsoRedirectGuard();
                    // T7.2 双 claim：优先 tenant_id（新），merchant_id 兜底（旧）；
                    // 仅当本地未手动切换租户（无 currentTenantId）时才用 claim 回填，避免覆盖用户选择
                    if (!localStorage.getItem("currentTenantId")) {
                        var claimTenantId = getClaimTenantId(decodeJwtClaims(res.data.data));
                        if (claimTenantId) {
                            localStorage.setItem("currentTenantId", claimTenantId);
                        }
                    }
                    that.setState({
                        status: "success",
                        message: "登录成功",
                        description: "正在跳转至目标页面...",
                        redirectUrl: redirectUrl,
                        code: code,
                        countdown: 3,
                    });
                    that.redirectTimer = setTimeout(that.handleRedirect, 3000);
                } else {
                    that.setState({
                        status: "error",
                        message: "登录失败",
                        description: res.data.msg || "Token 兑换失败，请返回重新登录。",
                        redirectUrl: SSO_CONFIG.GRAPH_URL,
                    });
                }
            })
            .catch((err) => {
                that.setState({
                    status: "error",
                    message: "网络错误",
                    description: err?.message || "请求异常，请检查网络后重试。",
                    redirectUrl: SSO_CONFIG.GRAPH_URL,
                });
            });
    };

    handleRedirect = () => {
        var that = this;
        var redirectUrl = that.state.redirectUrl;
        var code = that.state.code;
        window.location.href = appendSsoCode(redirectUrl, code);
    };

    onSlideVerify = (success) => {
        var that = this;
        if (success) {
            that.setState({ status: "loading", message: "验证通过，正在登录..." }, function() {
                that.handleExchange();
            });
        } else {
            that.setState({
                status: "error",
                message: "验证失败",
                description: "滑动拼图验证未通过，请重试。",
                redirectUrl: that.state.redirectUrl || "/",
            });
        }
    };

    onCaptchaSubmit = () => {
        var that = this;
        var captchaValue = that.state.captchaValue.trim();
        if (!captchaValue) {
            that.setState({ description: "请输入验证码" });
            return;
        }
        that.setState({ captchaLoading: true });
        // 图形验证码核验对接 apigate 真实端点 /graph/captcha/verify（参数 captchaId + code，返回 data.valid）
        var captchaId = that.state.captchaId || "";
        HttpPost("graph/captcha/verify", { captchaId: captchaId, code: captchaValue })
            .then((res) => {
                that.setState({ captchaLoading: false });
                if (res.data.code === 200 && res.data.data && res.data.data.valid === true) {
                    that.setState({ status: "loading", message: "验证通过，正在登录..." }, function() {
                        that.handleExchange();
                    });
                } else {
                    that.setState({
                        status: "error",
                        message: "验证失败",
                        description: res.data.msg || "验证码错误，请重试。",
                        redirectUrl: that.state.redirectUrl || "/",
                    });
                }
            })
            .catch((err) => {
                that.setState({ captchaLoading: false });
                that.setState({
                    status: "error",
                    message: "网络错误",
                    description: err?.message || "验证请求异常，请重试。",
                    redirectUrl: that.state.redirectUrl || "/",
                });
            });
    };

    renderVerifyComponent() {
        var that = this;
        var verifyType = that.state.verifyType;

        if (verifyType === "slide") {
            return (
                <div className="sso-verify">
                    <SlideCaptcha onVerify={that.onSlideVerify} />
                </div>
            );
        }

        if (verifyType === "captcha") {
            return (
                <div className="sso-verify">
                    <Form layout="vertical" onFinish={that.onCaptchaSubmit}>
                        <Form.Item label="验证码">
                            <Input
                                placeholder="请输入图形验证码"
                                maxLength={6}
                                value={that.state.captchaValue}
                                onChange={(e) => that.setState({ captchaValue: e.target.value })}
                            />
                        </Form.Item>
                        <Form.Item>
                            <Button type="primary" htmlType="submit" loading={that.state.captchaLoading} block>
                                验证并登录
                            </Button>
                        </Form.Item>
                    </Form>
                </div>
            );
        }

        return null;
    }

    render() {
        var that = this;
        var status = that.state.status;
        var message = that.state.message;
        var description = that.state.description;
        var verifyType = that.state.verifyType;
        var verifyRequired = that.state.verifyRequired;

        return (
            <div className="sso-page">
                <Card className="sso-card" bordered={false} bodyStyle={{padding: 0}}>
                    <div className="sso-brand">
                        <div className="sso-logo">H</div>
                        <Title level={3} style={{ margin: 0, color: "#1a1a1a" }}>
                            HOTTOL
                        </Title>
                        <Text type="secondary" className="brand-name">河图洛书 · 云平台管理控制台</Text>
                    </div>

                    <div className="sso-content">
                        {status === "loading" && !verifyRequired && (
                            <div className="sso-state">
                                <Spin size="large" tip="正在验证登录信息..." />
                            </div>
                        )}

                        {verifyRequired && verifyType !== "none" && (
                            <div className="sso-state">
                                <Spin size="large" tip={message || "安全验证中..."} />
                                {that.renderVerifyComponent()}
                            </div>
                        )}

                        {status === "success" && (
                            <Result
                                status="success"
                                title={message}
                                subTitle={description}
                                extra={[
                                    <Space key="actions" direction="vertical" size="small">
                                        <span className="sso-countdown">3 秒后自动跳转...</span>
                                        <Button type="link" onClick={that.handleRedirect}>
                                            立即跳转
                                        </Button>
                                    </Space>,
                                ]}
                            />
                        )}

                        {status === "error" && (
                            <Result
                                status="error"
                                title={message}
                                subTitle={description}
                                extra={[
                                    <Space key="actions" size="middle">
                                        <Button
                                            type="primary"
                                            onClick={() => {
                                                window.location.href = SSO_CONFIG.GRAPH_URL;
                                            }}
                                        >
                                            返回登录页
                                        </Button>
                                        <Button
                                            onClick={() => {
                                                window.location.href = "/";
                                            }}
                                        >
                                            返回首页
                                        </Button>
                                    </Space>,
                                ]}
                            />
                        )}
                    </div>
                </Card>
            </div>
        );
    }
}
