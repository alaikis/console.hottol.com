// auth.js — 登录态 / 租户解析（函数组件 Provider + hooks）
// 读 localStorage.appToken，claim 双读 tenant_id 优先 merchant_id 兜底（apigate T7.2 平滑迁移）
// 与 extract/request.js 的 decodeJwtClaims/getClaimTenantId 语义对齐
'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';

// 解码 appToken（base64 解壳 → 切 header.payload.signature → base64url 解 payload）
export function decodeJwtClaims(appToken) {
    if (!appToken || typeof window === 'undefined') return null;
    try {
        var raw = atob(appToken);
        var parts = raw.split('.');
        if (parts.length < 2) return null;
        var payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        while (payload.length % 4) payload += '=';
        return JSON.parse(atob(payload));
    } catch (e) {
        return null;
    }
}

// tenant_id（新 claim）优先，merchant_id（旧 claim）兜底
export function getClaimTenantId(claims) {
    if (!claims) return null;
    var tenantId = claims.tenant_id;
    if (tenantId !== undefined && tenantId !== null && String(tenantId) !== '0') return String(tenantId);
    var merchantId = claims.merchant_id;
    if (merchantId !== undefined && merchantId !== null && String(merchantId) !== '0') return String(merchantId);
    return null;
}

function readAuthState() {
    if (typeof window === 'undefined') return { token: null, claims: null, tenantId: null, currentTenantId: null };
    var token = localStorage.getItem('appToken');
    var claims = decodeJwtClaims(token);
    var currentTenantId = localStorage.getItem('currentTenantId') || getClaimTenantId(claims);
    return { token: token, claims: claims, tenantId: currentTenantId, currentTenantId: currentTenantId };
}

// AuthContext：暴露 token / claims / 登录态 / 登出
var AuthContext = createContext(null);

var EMPTY_AUTH_STATE = { token: null, claims: null, tenantId: null, currentTenantId: null };

export function AuthProvider({ children }) {
    // 初始态固定为空（服务端/客户端首屏一致），客户端挂载后再读 localStorage，避免 hydration mismatch
    var [state, setState] = useState(EMPTY_AUTH_STATE);

    var refresh = useCallback(function () {
        setState(readAuthState());
    }, []);

    useEffect(function () {
        refresh();
    }, [refresh]);

    var logout = useCallback(function () {
        localStorage.removeItem('appToken');
        localStorage.removeItem('currentTenantId');
        setState(readAuthState());
    }, []);

    return (
        <AuthContext.Provider value={{ ...state, isAuthed: !!state.token, refresh: refresh, logout: logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}

// TenantContext：暴露当前租户（currentTenantId）+ 切换
var TenantContext = createContext(null);

export function TenantProvider({ children }) {
    var auth = useAuth();
    var [tenant, setTenant] = useState(auth ? auth.currentTenantId : null);

    useEffect(function () {
        setTenant(auth.currentTenantId);
    }, [auth && auth.currentTenantId]);

    var switchTenant = useCallback(function (tenantId) {
        localStorage.setItem('currentTenantId', String(tenantId));
        setTenant(String(tenantId));
    }, []);

    return (
        <TenantContext.Provider value={{ tenantId: tenant, switchTenant: switchTenant }}>
            {children}
        </TenantContext.Provider>
    );
}

export function useTenant() {
    return useContext(TenantContext);
}
