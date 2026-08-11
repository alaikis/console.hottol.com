import {Menu} from "antd";
import React from "react";

export const invMenu = (
    <Menu items={[
        {key: "invoice", label: <a href="/Self/Finance/invoice" rel="noopener noreferrer">消费记录</a>},
        {key: "orders", label: <a href="/orders/list" rel="noopener noreferrer">订单管理</a>},
        {key: "settle", label: <a href="/Self/Finance/recharge" rel="noopener noreferrer">结算管理</a>},
        {key: "renew", label: <a href="/Self/Finance/renew" rel="noopener noreferrer">续费管理</a>},
    ]} />
)
export const stafMenu = (
    <Menu items={[
        {key: "info", label: <a href="/Services/Authorize/IAM/info" rel="noopener noreferrer">基本信息</a>},
        {key: "security", label: <a href="/Services/Authorize/IAM/security" rel="noopener noreferrer">安全管理</a>},
    ]} />
)
export const caseMenu= (
    <Menu items={[
        {key: "help", label: <a href="https://help.hottol.com" target="_blank" rel="noopener noreferrer">帮助中心</a>},
        {key: "workorder", label: <a href="/case/workorder" rel="noopener noreferrer">创建工单</a>},
        {key: "advance", label: <a href="/case/advance" rel="noopener noreferrer">专家服务</a>},
    ]} />
)
export const corpDrop = (
    <Menu items={[
        {key: "info", label: <a href="/Self/corp/info" rel="noopener noreferrer">企业管理</a>},
        {key: "staf", label: <a href="/Self/corp/staf" rel="noopener noreferrer">员工管理</a>},
        {key: "bu", label: <a href="/Self/corp/bu" rel="noopener noreferrer">组织管理</a>},
    ]} />
)
