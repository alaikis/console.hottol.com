// request.js — axios 单例 + 拦截器 + HttpPost/GWPost/AdminPost/getSigure
// 逐字对齐 docs/superpowers/extract/request.js，import.meta.env.VITE_* → process.env.NEXT_PUBLIC_*
// 'use client' + isSSR 守卫：拦截器仅在浏览器执行，SSR 期直接放行/拒绝（不访问 window/localStorage）
"use client";

import axios from 'axios';
import { SSO_CONFIG, appendSsoCode } from './ssoConfig';

const isSSR = typeof window === 'undefined';

const isDev = process.env.NODE_ENV === 'development';
const apiUrl = isDev
    ? ""
    : (process.env.NEXT_PUBLIC_API_URL || "https://api.hottol.com/iam");
const GWAPIUrl = process.env.NEXT_PUBLIC_GW_API_URL || "https://api.hottol.com/op";
const allowedOrigin = process.env.NEXT_PUBLIC_APP_ORIGIN || "https://devhub.hottol.com";

export var BaseUrl = {
    SSO: SSO_CONFIG.CALLBACK_URL,
    SSO_GRAPH: SSO_CONFIG.GRAPH_URL,
    API: apiUrl
}

/**
 * ==================== JWT claim 解析（T7.2 平滑迁移） ====================
 * 后端签发的登录 token 是「base64 包裹的 HS512 JWT」：
 *   appToken = base64( header.payload.signature )
 * 此处提供「解码 payload 提取 tenant 标识」的辅助，供 SSO 登录落地 / 请求头 X-Tenant-Id 兜底。
 * 兼容新旧 claim（双写并存，迁移期内 tenant_id == merchant_id）。
 */

// 解码 appToken（base64 解壳 → 切 header.payload.signature → base64url 解 payload → JSON.parse）。
// 解析失败返回 null（调用方按「无可用租户声明」降级，不抛异常不影响主流程）。
export function decodeJwtClaims(appToken) {
    if (!appToken) return null
    try {
        var raw = atob(appToken)
        var parts = raw.split('.')
        if (parts.length < 2) return null
        var payload = parts[1].replace(/-/g, '+').replace(/_/g, '/')
        while (payload.length % 4) payload += '='
        return JSON.parse(atob(payload))
    } catch (e) {
        return null
    }
}

// 从解析后的 claims 取「当前租户标识」：tenant_id（新）优先，merchant_id（旧）兜底。
export function getClaimTenantId(claims) {
    if (!claims) return null
    var tenantId = claims.tenant_id
    if (tenantId !== undefined && tenantId !== null && String(tenantId) !== '0') {
        return String(tenantId)
    }
    var merchantId = claims.merchant_id
    if (merchantId !== undefined && merchantId !== null && String(merchantId) !== '0') {
        return String(merchantId)
    }
    return null
}

// getUploadProps 返回 Upload 组件的通用属性（T6.5 修复轮次 · Review Finding 3）：
// 工厂函数：在组件渲染展开时实时读取 localStorage，把当前租户标识 X-Tenant-Id 合并进 headers。
export function getUploadProps() {
    var headers = {
        Authorization: 'AppToken ' + localStorage.getItem('appToken')
    }
    var currentTenantId = localStorage.getItem('currentTenantId')
    if (currentTenantId) {
        headers['X-Tenant-Id'] = currentTenantId
    }
    return {
        action: apiUrl + '/system/upload',
        multiple: true,
        headers: headers
    }
}

function getSignUrl() {
    var redirectPath = window.location.pathname;
    return `${SSO_CONFIG.GRAPH_URL}?redirectUrl=${encodeURI(redirectPath)}`
}

// 循环跳保护：localStorage 计数 + 时间戳窗口。
const SSO_REDIRECT_GUARD_KEY = "sso_redirect_guard";
const SSO_REDIRECT_GUARD_WINDOW_MS = 30000;
const SSO_REDIRECT_GUARD_LIMIT = 5;

function allowSsoRedirect() {
    var now = Date.now();
    var rec = {};
    try {
        rec = JSON.parse(localStorage.getItem(SSO_REDIRECT_GUARD_KEY) || "{}");
    } catch (e) {
        rec = {};
    }
    var recent = (Array.isArray(rec.hits) ? rec.hits : []).filter(function (t) {
        return now - t < SSO_REDIRECT_GUARD_WINDOW_MS;
    });
    if (recent.length >= SSO_REDIRECT_GUARD_LIMIT) {
        return false;
    }
    recent.push(now);
    rec.hits = recent;
    try {
        localStorage.setItem(SSO_REDIRECT_GUARD_KEY, JSON.stringify(rec));
    } catch (e) {
        // 存储不可用时不阻塞跳转
    }
    return true;
}

// 登录成功后调用，清掉循环保护计数。
export function clearSsoRedirectGuard() {
    try {
        localStorage.removeItem(SSO_REDIRECT_GUARD_KEY);
    } catch (e) {
        // ignore
    }
}

function warnSsoRedirectLoop() {
    try {
        var msg = "登录跳转异常（短时间内多次跳转），已停止自动跳转。\n"
            + "请手动访问登录页：https://graph.hottol.com/sign";
        window.alert(msg);
    } catch (e) {
        // ignore
    }
}

var ssoRedirected = false;
var ssoRedirecting = false;
// 会话启动 SSO 跳转去重（模块级，页面生命周期内仅触发一次）：
// 首屏多 useQuery 并发 + React Query retry=1 重试，会在登录流未落地前反复触发 window.location.href 跳 SSO，
// 形成跳转风暴（graph.hottol.com 回跳 /sso?code=... 时若 token 未写回 localStorage 则再次 302 循环，最终卡空白页）。
// 加 startedSsoJump 标志：仅首个未登录请求触发 SSO 跳转，后续请求（含 retry）直接 reject 不重定向。
var startedSsoJump = false;

if (!isSSR) {
axios.interceptors.request.use(
    config => {
        let appToken = localStorage.getItem('appToken')
        let currPath = window.location.pathname
        if (currPath !== '/sso') {
            ssoRedirected = false;
        }
        if (appToken && currPath !== '/sso') {
            ssoRedirecting = false;
            // 登录后（token 落地）重置会话去重标志，允许下次登录失效时再次跳转
            startedSsoJump = false;
        }
        if (!appToken && currPath!=='/sso') {
            if (!ssoRedirecting) {
                ssoRedirecting = true;
                if (!startedSsoJump && allowSsoRedirect()) {
                    startedSsoJump = true;
                    window.location.href = getSignUrl()
                }
                // startedSsoJump 已 true（同会话已发起过 SSO 跳转）→ 不再重定向，直接 reject
                // 避免 React Query retry / 并发 useQuery 形成跳转风暴
                else if (!startedSsoJump) {
                    warnSsoRedirectLoop()
                }
            }
            return Promise.reject({ __ssoRedirect: true, message: 'Redirecting to SSO login' })
        } else if (appToken && currPath==='/sso') {
            if (!ssoRedirected) {
                ssoRedirected = true;
                var redirectUrl = new URLSearchParams(window.location.search).get('redirectUrl') || '/';
                var ssoCode = new URLSearchParams(window.location.search).get('code');
                window.location.href = appendSsoCode(redirectUrl, ssoCode);
            }
            return config;
        } else if (!appToken && currPath==='/sso') {
            return config
        } else {
            if (appToken && !config.headers.Authorization) {
                config.headers.Authorization = 'AppToken ' + appToken
            }
            var currentTenantId = localStorage.getItem('currentTenantId')
            if (!currentTenantId) {
                var fallbackTenantId = getClaimTenantId(decodeJwtClaims(appToken))
                if (fallbackTenantId) {
                    currentTenantId = fallbackTenantId
                }
            }
            if (currentTenantId) {
                config.headers['X-Tenant-Id'] = currentTenantId
            }
            if (config.data instanceof FormData) {
                delete config.headers['Content-Type']
            }
            return config
        }
    },
    err => {
        return Promise.reject(err)
    }
)

axios.interceptors.response.use(
    response => {
        let currPath = window.location.pathname
        if (response.data && response.data.code === 900 && currPath!=='/sso') {
            if (!ssoRedirecting) {
                ssoRedirecting = true;
                if (!startedSsoJump && allowSsoRedirect()) {
                    startedSsoJump = true;
                    window.location.href = getSignUrl()
                } else if (!startedSsoJump) {
                    warnSsoRedirectLoop()
                }
            }
            return response
        } else {
            return response
        }
    },
    err => {
        let currPath = window.location.pathname
        if (err.response && err.response.status === 401 && currPath!=='/sso') {
            if (!ssoRedirecting) {
                ssoRedirecting = true;
                if (!startedSsoJump && allowSsoRedirect()) {
                    startedSsoJump = true;
                    window.location.href = getSignUrl()
                } else if (!startedSsoJump) {
                    warnSsoRedirectLoop()
                }
            }
        }
        return Promise.reject(err)
    }
)
}

const HttpPost = (url, params = null, config = {}) => {
    var api = url;
    if (url.indexOf('http') === -1) {
        api = apiUrl.replace(/\/+$/, '') + '/' + url.replace(/^\/+/, '');
    }
    return axios.post(api, params, config)
}

const HttpPostBlob = (url, params = null) => {
    var api = url;
    if (url.indexOf('http') === -1) {
        api = apiUrl.replace(/\/+$/, '') + '/' + url.replace(/^\/+/, '');
    }
    var appToken = typeof window !== 'undefined' ? localStorage.getItem('appToken') : null;
    var headers = { responseType: 'blob' };
    if (appToken) headers.Authorization = 'AppToken ' + appToken;
    var currentTenantId = typeof window !== 'undefined' ? localStorage.getItem('currentTenantId') : null;
    if (currentTenantId) headers['X-Tenant-Id'] = currentTenantId;
    return axios.post(api, params, { headers: headers })
}

const GWPost = (url, params = null) => {
    url = `${GWAPIUrl}${url}`
    return HttpPost(url, params)
}

// ==================== 管理面 /admin/* 请求封装（T6.3） ====================
// 请求体 { key, bizContent } + HMAC 签名头，后端 AdminAuthFilter 校验。
// 凭据存 localStorage（hottol_admin_key / hottol_admin_secret），缺失时拒绝。

function sortObjectKeys(obj) {
    if (Array.isArray(obj)) {
        return obj.map(function (v) { return v && typeof v === 'object' ? sortObjectKeys(v) : v; });
    }
    var sorted = {};
    Object.keys(obj).sort().forEach(function (k) {
        var v = obj[k];
        sorted[k] = v && typeof v === 'object' ? sortObjectKeys(v) : v;
    });
    return sorted;
}
function toSignValue(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') return JSON.stringify(sortObjectKeys(v));
    return String(v);
}

// 计算管理面签名：参数按字典序拼接 k=v（& 连接）→ HMAC-SHA256(secret) → hex → base64(hex)。
const getSigure = async (data, secret) => {
    var keys = Object.keys(data).sort();
    var parts = keys.map(function (k) { return k + '=' + toSignValue(data[k]); });
    var sigstring = parts.join('&');
    var enc = new TextEncoder();
    var keyData = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    var sig = await crypto.subtle.sign('HMAC', keyData, enc.encode(sigstring));
    var hex = Array.from(new Uint8Array(sig)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    return btoa(hex);
}

const AdminPost = async (url, params = {}) => {
    var key = localStorage.getItem('hottol_admin_key');
    var secret = localStorage.getItem('hottol_admin_secret');
    if (!key || !secret) {
        return Promise.reject({
            isAdminCredentialError: true,
            message: '管理面开发者密钥未配置（localStorage: hottol_admin_key / hottol_admin_secret）',
        });
    }
    var biz = params || {};
    if (Object.keys(biz).length === 0) {
        return Promise.reject({
            message: '管理面请求参数不能为空',
        });
    }
    var now = Math.floor(Date.now() / 1000);
    var nonce = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : (Date.now().toString(36) + Math.random().toString(36).substr(2));
    biz.timestamp = now;
    biz.nonce = nonce;
    var sign = await getSigure(biz, secret);
    return HttpPost(url, { key: key, bizContent: JSON.stringify(biz) }, { headers: { Authorization: sign } });
}

const GWAPI = {
    getCountries: function (filter) {
        return GWPost("/open/country/list", filter)
    },
    getCurrencies: function (filter) {
        return GWPost("/open/currency/list", filter)
    },
    getLanguages: function (filter) {
        return GWPost("/open/language/list", filter)
    },
    getUnits: function (filter) {
        return GWPost("/open/unit/list", filter)
    }
}

export default HttpPost
export {GWAPI, HttpPostBlob, AdminPost, getSigure}
