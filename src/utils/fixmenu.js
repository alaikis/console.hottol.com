import {Menu} from "antd";
import React from "react";

export const invMenu = (
    <span>
        <Menu.Item>
            <a href="/finance/invoice" rel="noopener noreferrer">消费记录</a>
        </Menu.Item>
        <Menu.Item>
            <a href="/orders/list" rel="noopener noreferrer">订单管理</a>
        </Menu.Item>
        <Menu.Item>
            <a href="/finance/recharge" rel="noopener noreferrer">结算管理</a>
        </Menu.Item>
        <Menu.Item>
            <a href="/finance/renew" rel="noopener noreferrer">续费管理</a>
        </Menu.Item>
    </span>
)
export const stafMenu = (
    <Menu>
        <Menu.Item>
            <a href="/iam/info" rel="noopener noreferrer">基本信息</a>
        </Menu.Item>
        <Menu.Item>
            <a href="/iam/security" rel="noopener noreferrer">安全管理</a>
        </Menu.Item>
    </Menu>
)
export const caseMenu= (
    <Menu>
        <Menu.Item>
            <a href="https://help.hottol.com" target="_blank" rel="noopener noreferrer">帮助中心</a>
        </Menu.Item>
        <Menu.Item>
            <a href="/case/workorder" rel="noopener noreferrer">创建工单</a>
        </Menu.Item>
        <Menu.Item>
            <a href="/case/advance" rel="noopener noreferrer">专家服务</a>
        </Menu.Item>
    </Menu>
)
export const corpDrop = (
    <Menu>
        <Menu.Item>
            <a href="/corp/info" rel="noopener noreferrer">企业管理</a>
        </Menu.Item>
        <Menu.Item>
            <a href="/corp/staf" rel="noopener noreferrer">员工管理</a>
        </Menu.Item>
        <Menu.Item>
            <a href="/corp/bu" rel="noopener noreferrer">组织管理</a>
        </Menu.Item>
    </Menu>
)
