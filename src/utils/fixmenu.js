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

/**
 * ==================== 服务菜单业务域分组（T6.2 服务区分组） ====================
 * 侧栏一级服务菜单（top === 0）按业务域分组渲染。
 *
 * T6.4 后端 MenuService.applyV2Grouping 在返回的菜单项上附带 group 字段
 * （v2 值如 IAM中心/消息中心/文件中心/运营中心/AI-BI中心）。
 * 本函数优先消费该字段（C09：避免前后端关键字漂移），后端未返回时降级为
 * 按 SERVICE_GROUP_DEFS 关键字匹配（向后兼容）。
 */
export const SERVICE_GROUP_DEFS = [
    { key: 'auth',      name: '授权与身份',   icon: 'fa-key',             matchers: ['授权', '用户', '开发者'] },
    { key: 'messaging', name: '消息服务',     icon: 'fa-sms',             matchers: ['通信服务', '短信', '邮件', '推送', '公众号'] },
    { key: 'file',      name: '文件与存储',   icon: 'fa-database',        matchers: ['存储服务', '文件文档', '文件', '云盘'] },
    { key: 'report',    name: '报表与统计',   icon: 'fa-chart-bar',       matchers: ['报表', '统计'] },
    { key: 'translate', name: '翻译服务',     icon: 'fa-language',        matchers: ['人工智能', '翻译', '语料'] },
    { key: 'scheduler', name: '计算与调度',   icon: 'fa-clock',           matchers: ['计算', '调度', '计划任务'] },
    { key: 'workflow',  name: '工作流与运维', icon: 'fa-project-diagram', matchers: ['商业服务', '工作流', '流程', '备份', '同步'] },
    { key: 'inp',       name: '网络与INP',    icon: 'fa-network-wired',   matchers: ['网络', '内网穿透'] },
]

/** 未匹配到业务域的一级菜单归入「其他服务」（私有/待清理模块，由 T0.5/T6.4 处理） */
export const OTHERS_GROUP_DEF = { key: 'others', name: '其他服务', icon: 'fa-cubes' }

/**
 * 将一级服务菜单按业务域分组
 * @param {Array} menuList 后端 /system/user/menu/list 返回的菜单数组
 * @returns {Array} 非空分组 [{key, name, icon, items: [一级菜单...]}, ...]，空分组自动隐藏
 */
export function groupServiceMenus(menuList) {
    var tops = (Array.isArray(menuList) ? menuList : []).filter(function (mn) { return mn.top === 0; })
    var groups = SERVICE_GROUP_DEFS.map(function (def) {
        return { key: def.key, name: def.name, icon: def.icon, items: [] }
    })
    var others = { key: OTHERS_GROUP_DEF.key, name: OTHERS_GROUP_DEF.name, icon: OTHERS_GROUP_DEF.icon, items: [] }
    tops.forEach(function (mn) {
        // C09: 优先使用后端返回的 group 字段（避免前后端关键字漂移）
        if (mn.group && mn.group !== '') {
            var matched = groups.find(function (g) { return g.name === mn.group; })
            if (matched) { matched.items.push(mn); return; }
        }
        // 降级：关键字匹配（向后兼容，后端未返回 group 时生效）
        var name = (mn.name || '').trim()
        var hitKey = null
        for (var i = 0; i < SERVICE_GROUP_DEFS.length; i++) {
            if (SERVICE_GROUP_DEFS[i].matchers.some(function (m) { return name.indexOf(m) !== -1 })) {
                hitKey = SERVICE_GROUP_DEFS[i].key
                break
            }
        }
        if (hitKey) {
            for (var j = 0; j < groups.length; j++) {
                if (groups[j].key === hitKey) {
                    groups[j].items.push(mn)
                    break
                }
            }
        } else {
            others.items.push(mn)
        }
    })
    var result = groups.filter(function (g) { return g.items.length > 0 })
    if (others.items.length > 0) {
        result.push(others)
    }
    return result
}

/**
 * ==================== 管理区分组定义（T6.3 管理区分组） ====================
 * 管理区是「管理员专属」的静态导航区，与侧栏服务菜单（数据来源 /system/user/menu/list）不同：
 * 管理区菜单项不来自后端菜单接口，而是由前端按 spec 场景静态定义（组织与成员/套餐与用量/
 * 费用中心/开放平台/系统设置），故不复用 SERVICE_GROUP_DEFS 的名称关键字匹配机制
 * （那是为「后端菜单 → 业务域」映射设计的），这里为每个菜单项显式声明：
 *   - path：前端路由（注册于 src/routes/router.js /manage/*）
 *   - endpoint：对应后端管理端点（/admin/*，受 AdminAuthFilter HMAC 签名保护，见 request.js AdminPost）
 * 未在 items 中声明的管理端点不会出现在导航里，后续新增页面只需追加 items 项。
 */
export const ADMIN_GROUP_DEFS = [
    {
        key: 'org',
        name: '组织与成员',
        icon: 'fa-users',
        items: [
            { key: 'org-dept',   name: '部门管理', path: '/manage/org/dept',       endpoint: '/admin/org/dept/list',         description: '平台组织架构与部门层级管理' },
            { key: 'org-member', name: '成员管理', path: '/manage/org/member',     endpoint: '/admin/org/member/list',       description: '平台成员账号与所属部门管理' },
        ],
    },
    {
        key: 'package',
        name: '套餐与用量',
        icon: 'fa-box',
        items: [
            { key: 'package-list', name: '套餐管理', path: '/manage/package',      endpoint: '/admin/package/list',          description: '套餐 CRUD 与资源配额组配置' },
            { key: 'quota-list',   name: '配额管理', path: '/manage/quota',        endpoint: '/admin/quota/list',            description: '短信/邮件/存储/API 调用量配额配置' },
            { key: 'usage-list',   name: '用量统计', path: '/manage/usage',        endpoint: '/admin/usage/aggregate',       description: '按租户+资源+日聚合的用量查询' },
        ],
    },
    {
        key: 'finance',
        name: '费用中心',
        icon: 'fa-credit-card',
        items: [
            { key: 'alert-rule',    name: '告警规则', path: '/manage/alert',       endpoint: '/admin/alert/rule/list',       description: '阈值告警与超额策略配置' },
            { key: 'billing-price', name: '计费管理', path: '/manage/billing',     endpoint: '/admin/billing/price/list',    description: '资源单价与计费逻辑管理' },
            { key: 'statement',     name: '账单管理', path: '/manage/statement',   endpoint: '/admin/billing/statement/list', description: '月度账单生成、明细与导出' },
        ],
    },
    {
        key: 'open',
        name: '开放平台',
        icon: 'fa-code',
        items: [
            { key: 'developer-app', name: '开发者应用', path: '/manage/developer', endpoint: '/admin/developer/app/list',     description: '开发者应用密钥与限流管理' },
            { key: 'rbac-role',     name: '角色权限',   path: '/manage/rbac',       endpoint: '/admin/rbac/role/list',        description: '角色与权限分配管理' },
        ],
    },
    {
        key: 'system',
        name: '系统设置',
        icon: 'fa-cog',
        items: [
            // real: true 表示已实现真实页面（T6.3 首个真实核心页：系统配置），其余为占位页面
            { key: 'system-config', name: '系统配置', path: '/manage/system/config', endpoint: '/admin/system/configure/list', description: '系统配置项列表维护', real: true },
            { key: 'audit-log',     name: '审计日志', path: '/manage/system/audit',  endpoint: '/admin/audit/log/list',        description: '平台操作审计日志查询' },
        ],
    },
]
