import React, { Component } from "react";
import HttpPost, { BaseUrl, decodeJwtClaims, getClaimTenantId, clearSsoRedirectGuard } from "../utils/request";
import { SSO_CONFIG, appendSsoCode } from "../utils/ssoConfig";
import * as UI from "antd";
import "./sso.css";

const { Spin, Result, Button, Typography, Space, Card } = UI;
const Title = Typography.Title;
const Text = Typography.Text;

export default class SSO extends Component {
    constructor(props) {
        super(props);
        this.state = {
            status: "loading", // loading | success | error
            message: "",
            description: "",
            redirectUrl: "/",
            countdown: 3,
        };
    }

    componentDidMount() {
        this.handleExchange();
    }

    componentWillUnmount() {
        if (this.redirectTimer) {
            clearTimeout(this.redirectTimer);
            this.redirectTimer = null;
        }
    }

    handleExchange = () => {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        const redirectUrl = params.get("redirectUrl") || "/";

        if (localStorage.getItem('appToken')) {
            // 早退分支（已登录）同样补带 code，避免外部系统回跳丢参
            window.location.href = appendSsoCode(redirectUrl, code);
            return;
        }

        if (!code) {
            // 清除重定向保护计数（正常登录流程触发，不应计入循环）
            try {
                localStorage.removeItem("sso_redirect_guard");
            } catch (e) {}
            var target = SSO_CONFIG.GRAPH_URL;
            var sep = target.indexOf("?") === -1 ? "?" : "&";
            window.location.replace(target + sep + "redirectUrl=" + encodeURIComponent(redirectUrl));
            return;
        }

        // 兑换端点 = 后端 /graph/exchangetoken（Beego 自动路由：方法名 ExchangeToken，
        // 且 AuthMiddleware.go OPENPATH 已列入免鉴权开放路径），用 code 兑换 appToken。
        HttpPost("graph/exchangetoken", { code: code })
            .then((res) => {
                if (res.data.code === 200 && res.data.data) {
                    localStorage.setItem("appToken", res.data.data);
                    // 登录成功：清掉循环跳保护计数，避免影响下次正常跳转
                    clearSsoRedirectGuard();
                    // T7.2 平滑迁移（登录态双 claim 兼容）：
                    // 后端 ExchangeToken 现签发 User + tenant_id（新）+ merchant_id（旧）+ session_id。
                    // 前端把 token 视为不透明串（鉴权由 ApiFilter/TenantFilter 完成），此处仅做
                    // 租户上下文的轻量落地：若本地尚无 currentTenantId（旧会话/首次登录），
                    // 从 claims 取默认租户标识（tenant_id 优先、merchant_id 兜底，迁移期相等），
                    // 使切换前的早期请求即可携带正确的 X-Tenant-Id；已有切换值则不覆盖（尊重用户切换选择）。
                    if (!localStorage.getItem("currentTenantId")) {
                        var claimTenantId = getClaimTenantId(decodeJwtClaims(res.data.data));
                        if (claimTenantId) {
                            localStorage.setItem("currentTenantId", claimTenantId);
                        }
                    }
                    this.setState({
                        status: "success",
                        message: "登录成功",
                        description: "正在跳转至目标页面...",
                        redirectUrl: redirectUrl,
                        code: code,
                        countdown: 3,
                    });
                    // 倒计时跳转（用 setTimeout 替代 antd Countdown，
                    // 后者非 antd 顶层导出，解构得 undefined 会抛 React #130）
                    this.redirectTimer = setTimeout(this.handleRedirect, 3000);
                } else {
                    this.setState({
                        status: "error",
                        message: "登录失败",
                        description: res.data.msg || "Token 兑换失败，请返回重新登录。",
                        redirectUrl: SSO_CONFIG.GRAPH_URL,
                    });
                }
            })
            .catch((err) => {
                this.setState({
                    status: "error",
                    message: "网络错误",
                    description: err?.message || "请求异常，请检查网络后重试。",
                    redirectUrl: SSO_CONFIG.GRAPH_URL,
                });
            });
    };

    handleRedirect = () => {
        const { redirectUrl, code } = this.state;
        window.location.href = appendSsoCode(redirectUrl, code);
    };

render() {
        const { status, message, description, countdown } = this.state;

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
                        {status === "loading" && (
                            <div className="sso-state">
                                <Spin size="large" tip="正在验证登录信息..." />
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
                                        <Button type="link" onClick={this.handleRedirect}>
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
