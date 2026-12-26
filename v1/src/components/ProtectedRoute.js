/**
 * ==================== 权限路由守卫（T6.6） ====================
 * 路由级守卫组件（类组件，遵循项目规范）：
 *   1. 登录态守卫：localStorage.appToken 缺失 → 跳转登录页（/sso）
 *   2. 权限守卫（UX 层）：按「路由声明的所需权限」（route meta，方案 C）与用户信息比对
 *      - requiresSuperUser：仅超级管理员可访问（管理区 /manage/* 使用；数据来自
 *        system/user/current 返回的 staf.superUser 字段，与 T6.3 管理区入口判定同源）
 *      - requiredPermissions：通用权限码数组（C 方案扩展；路由声明的权限码需全部命中
 *        staf.permissions 才放行；用户对象暂未返回该字段时 fail-closed 视为无权限；
 *        superUser 视为拥有全部权限）
 *   3. 加载中状态：权限数据未就绪时显示 Spin，避免 403/登录页闪跳
 * 说明：前端权限判断仅是 UX 层体验优化，数据安全由后端接口鉴权保障（T6.3 结论：
 * 管理面 /admin/* 有 AdminAuthFilter HMAC 保护，业务面由后端 RBAC CheckPermission 拦截）。
 */

import React, { Component } from 'react'
import { Navigate } from 'react-router-dom'
import * as UI from 'antd'
import HttpPost from '../utils/request'

// 模块级用户信息缓存：登录态下一次拉取（system/user/current）后按 appToken 关联复用，
// 避免路由切换/多页面挂载时重复请求。
// 缓存以 appToken 为键：仅当缓存 token 与当前 appToken 一致时才命中，防止换号后
// 残留前一个账号的权限数据（superUser 误放行仅为 UX 层，后端鉴权仍生效）。
// 当前退出登录（Layout）与 SSO 登录均强制整页刷新、模块状态随刷新重置，缓存天然失效；
// 按 token 隔离是未来纯 SPA 换号登录场景的兜底。
let cachedStaf = null

// 同一 token 的拉取请求进行中标记：并发挂载时去重，避免重复请求（替代原 state.loading 状态）
let pendingToken = null

// 按 token 读取缓存：仅当缓存与当前 appToken 对应时才返回用户信息（否则视为未命中）
function getCachedStaf(token) {
    if (cachedStaf && cachedStaf.token === token) return cachedStaf.staf
    return null
}

export default class ProtectedRoute extends Component {
    constructor(props) {
        super(props)
        var token = localStorage.getItem('appToken')
        var staf = getCachedStaf(token)
        this.state = {
            staf: staf,
            // 权限数据是否已就绪：无需权限校验或已有缓存（构造时同步置位）为 true
            stafResolved: !!(staf || !this.needsPermission(props))
        }
    }

    /**
     * 是否需要在渲染前取得用户权限数据（路由声明了权限要求时才需要）
     * @param {object} props 缺省取 this.props
     * @returns {boolean}
     */
    needsPermission(props) {
        props = props || this.props
        return !!(props.requiresSuperUser ||
            (Array.isArray(props.requiredPermissions) && props.requiredPermissions.length > 0))
    }

    componentDidMount() {
        this.maybeLoadStaf()
    }

    /**
     * 登录态下按需拉取用户信息（system/user/current）。
     * 拉取失败 fail-closed：视为无权限（管理区将进入 403 页），登录态本身仍以 token 为准。
     */
    maybeLoadStaf() {
        var that = this
        var token = localStorage.getItem('appToken')
        if (!token || !this.needsPermission()) return
        if (this.state.stafResolved) return
        // 并发挂载竞态兜底：构造后其他实例可能已写入缓存，按 token 校验后直接复用
        var cached = getCachedStaf(token)
        if (cached) {
            this.setState({ staf: cached, stafResolved: true })
            return
        }
        // 同一 token 的拉取请求进行中则跳过（并发挂载去重，避免重复请求）
        if (pendingToken === token) return
        pendingToken = token
        HttpPost('system/user/current').then(function (resp) {
            var staf = (resp && resp.data && resp.data.data) || {}
            cachedStaf = { token: token, staf: staf }
            pendingToken = null
            that.setState({ staf: staf, stafResolved: true })
        }).catch(function () {
            // 拉取失败：按无权限处理（fail-closed），避免未知状态放行；
            // 仅清空当前 token 对应的缓存，不影响其他账号已缓存的数据
            if (cachedStaf && cachedStaf.token === token) cachedStaf = null
            pendingToken = null
            that.setState({ staf: null, stafResolved: true })
        })
    }

    render() {
        var token = localStorage.getItem('appToken')
        // 1. 未登录 → 跳转登录页（/sso 为 OAuth 凭证交换/登录入口页，已注册于路由表）
        if (!token) {
            return <Navigate to="/sso" replace />
        }
        // 2. 权限数据加载中 → 显示 Spin，绝不闪跳 403（stafResolved 保证拉取失败后不再停留此态）
        if (this.needsPermission() && !this.state.stafResolved) {
            return (
                <div style={{ padding: '80px 0', textAlign: 'center' }}>
                    <UI.Spin size="large" tip="正在校验访问权限..." />
                </div>
            )
        }
        var staf = this.state.staf || {}
        // 3. 超级管理员校验（管理区 /manage/*，路由声明 requiresSuperUser）
        if (this.props.requiresSuperUser && !staf.superUser) {
            return <Navigate to="/no-permission" replace />
        }
        // 4. 通用权限码校验（C 方案扩展：requiredPermissions 与 staf.permissions 比对；superUser 视为全权限）
        var perms = this.props.requiredPermissions
        if (Array.isArray(perms) && perms.length > 0) {
            var owned = Array.isArray(staf.permissions) ? staf.permissions : []
            var pass = !!staf.superUser || perms.every(function (p) { return owned.indexOf(p) !== -1 })
            if (!pass) {
                return <Navigate to="/no-permission" replace />
            }
        }
        // 5. 校验通过 → 放行渲染子路由
        return this.props.children
    }
}
