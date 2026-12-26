import React from "react";
import * as UI from "antd";
import { PageHeader } from '@ant-design/pro-layout';

/**
 * 管理区占位页面（T6.3）
 * 管理区大部分管理页面尚未实现，先以「标题 + 说明 + 空态」占位，保证路由可导航、不报错。
 * 真实页面落地时只需替换对应路由 element（见 src/routes/router.js /manage/*）。
 * props：
 *   - group      所属分组（组织与成员/套餐与用量/费用中心/开放平台/系统设置）
 *   - title      页面标题
 *   - description 页面功能说明
 *   - endpoint   对应后端管理端点（/admin/*，便于后续实现）
 */
export default class ManagePlaceholder extends React.Component {
    render() {
        var props = this.props;
        return (
            <div>
                <PageHeader
                    title={props.title}
                    subTitle={`${props.group} · 管理区`}
                    extra={[
                        <UI.Tag key="status" color="orange">建设中</UI.Tag>
                    ]}
                />
                <div style={{ padding: '48px 0', textAlign: 'center' }}>
                    <UI.Empty description="该管理页面正在建设中，敬请期待" style={{ marginBottom: 8 }}>
                        <div style={{ marginTop: 8, color: '#999' }}>
                            {props.description}
                        </div>
                        {props.endpoint &&
                            <div style={{ marginTop: 16 }}>
                                <UI.Typography.Text type="secondary" style={{ fontSize: 12 }}>
                                    对应后端端点：{props.endpoint}
                                </UI.Typography.Text>
                            </div>
                        }
                    </UI.Empty>
                </div>
            </div>
        );
    }
}
