import axios from 'axios';
import { SSO_CONFIG, appendSsoCode } from './ssoConfig';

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
 * 老的 SDK 直接把该字符串原样回传（对前端是不透明令牌，鉴权全部由后端完成），
 * 此处仅提供「解码 payload 提取 tenant 标识」的辅助，供 SSO 登录落地 / 请求头 X-Tenant-Id 兜底。
 *
 * 兼容新旧 claim（双写并存，迁移期内 tenant_id == merchant_id）：
 *   - 新 token：携带 User + tenant_id + merchant_id + session_id（T7.2）；
 *   - 旧 token：可能只有 User/exp/iat/nbf（T2.6 前签发），或仅多一个 merchant_id。
 * 读取时以新 claim tenant_id 优先、旧 claim merchant_id 兜底，两代结构均能取到当前租户标识。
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
// 迁移期内二者等价（T7.1 回填），返回任意一个都保证 X-Tenant-Id 与后端默认租户一致；
// 无任一 claim（纯旧 token）返回 null，调用方不注入该请求头、后端按 Merchant.Id 回退。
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

// getUploadProps 返回 antd Upload 组件的通用属性（T6.5 修复轮次 · Review Finding 3）：
// Upload 的 action 直连后端地址、不走 axios 拦截器，静态 headers 无法携带请求时的新鲜头部，
// 导致切换租户后上传请求仍回退默认租户上下文。故改为工厂函数：在组件渲染展开
// {...getUploadProps()} 时实时读取 localStorage，把当前租户标识 X-Tenant-Id 合并进 headers。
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
// 同一用户 30 秒内跳登录页 ≥5 次说明存在死循环（graph 未正确回跳 /sso?code=、
// 兑换失败、或部署侧异常），此时停止自动跳转，停在当前页并提示手动处理，
// 避免「/sso ↔ graph 反复横跳」把用户锁死在循环里。
// 阈值取 5 而非 3：单页并发请求已由 ssoRedirecting 去重，此处只需兜底
// 真正的跨页死循环；3 次过紧，用户快速切换 3 个未登录页面即误触。
const SSO_REDIRECT_GUARD_KEY = "sso_redirect_guard";
const SSO_REDIRECT_GUARD_WINDOW_MS = 30000;
const SSO_REDIRECT_GUARD_LIMIT = 5;

// 检查是否应放行本次跳转；返回 false 表示已达循环保护阈值，调用方应放弃跳转。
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

// 登录成功（SSO 兑换 token 成功）后调用，清掉循环保护计数。
function clearSsoRedirectGuard() {
    try {
        localStorage.removeItem(SSO_REDIRECT_GUARD_KEY);
    } catch (e) {
        // ignore
    }
}

// 触达循环保护时的降级提示：停在当前页，提示用户手动点登录（不自动跳，避免锁死）。
function warnSsoRedirectLoop() {
    try {
        var msg = "登录跳转异常（短时间内多次跳转），已停止自动跳转。\n"
            + "请手动访问登录页：https://graph.hottol.com/sign";
        window.alert(msg);
    } catch (e) {
        // ignore
    }
}

// 模块级标志：拦截器内 /sso + 已有 token 时只跳转一次，防止与 countdown 竞争导致多次跳转。
var ssoRedirected = false;
// 模块级标志：同一次页面加载中，未登录跳登录页只触发一次。
// 否则页面并发发起多个请求时，每个请求都会调用 allowSsoRedirect() 计数，
// 3 个请求即耗尽配额，误触发「短时间内多次跳转」保护。
var ssoRedirecting = false;

axios.interceptors.request.use(
    config => {
        let appToken = localStorage.getItem('appToken')
        let currPath = window.location.pathname
        // 离开 /sso 时重置标志，允许下次登录流程再次跳转
        if (currPath !== '/sso') {
            ssoRedirected = false;
        }
        // 已登录（有 token 且不在 /sso）：说明登录流程已走完，重置跳转中标志，
        // 避免登录成功后 SPA 内导航的请求仍被静默拒绝导致页面无数据。
        if (appToken && currPath !== '/sso') {
            ssoRedirecting = false;
        }
        if (!appToken && currPath!=='/sso') {
            // 同页仅首次请求触发跳转，后续请求静默拒绝，不重复计数
            if (!ssoRedirecting) {
                ssoRedirecting = true;
                if (allowSsoRedirect()) {
                    window.location.href = getSignUrl()
                } else {
                    warnSsoRedirectLoop()
                }
            }
            return Promise.reject({ __ssoRedirect: true, message: 'Redirecting to SSO login' })
        } else if (appToken && currPath==='/sso') {
            // 已有 token 且在 /sso 页面：登录成功回跳后直接跳转目标页。
            // 用模块级标志确保只跳转一次，避免与 SSO 页面 countdown 自动跳转竞争
            // 导致「短时间内多次跳转」错误。
            if (!ssoRedirected) {
                ssoRedirected = true;
                var redirectUrl = new URLSearchParams(window.location.search).get('redirectUrl') || '/';
                var ssoCode = new URLSearchParams(window.location.search).get('code');
                window.location.href = appendSsoCode(redirectUrl, ssoCode);
            }
            return config;
        } else if (!appToken && currPath==='/sso') {
            // /sso 页面且无 token：可能是 OAuth 回跳时 code 已过期或被拒绝
            // 不触发拦截器重定向（由 SSO 页面 handleExchange 处理）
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
        if (response.data.code === 900 && currPath!=='/sso') {
            // 同页仅首次触发跳转，避免并发 900 响应重复计数误触保护
            if (!ssoRedirecting) {
                ssoRedirecting = true;
                if (allowSsoRedirect()) {
                    window.location.href = getSignUrl()
                } else {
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
                if (allowSsoRedirect()) {
                    window.location.href = getSignUrl()
                } else {
                    warnSsoRedirectLoop()
                }
            }
        }
        return Promise.reject(err)
    }
)

const HttpPost = (url, params = null, config = {}) => {
    var api = url;
    if (url.indexOf('http') === -1) {
        // 避免双斜杠：apiUrl 末尾无 /，url 开头可能有 /
        api = apiUrl.replace(/\/+$/, '') + '/' + url.replace(/^\/+/, '');
    }
    return axios.post(api, params, config)
}

const HttpPostBlob = (url, params = null) => {
    var api = url;
    if (url.indexOf('http') === -1) {
        api = apiUrl.replace(/\/+$/, '') + '/' + url.replace(/^\/+/, '');
    }
    return axios.post(api, params, { responseType: 'blob' })
}

const GWPost = (url, params = null) => {
    url = `${GWAPIUrl}${url}`
    return HttpPost(url, params)
}

/**
 * ==================== 管理面 /admin/* 请求封装（T6.3） ====================
 * 后端 /admin/* 端点（AdminBaseApiController 家族）要求：
 *   1. 请求体为 { key, bizContent }，其中 bizContent 是业务参数对象的 JSON 字符串
 *   2. Authorization 头携带 HMAC 签名（AdminAuthFilter 校验，需系统开发者 key/secret）
 * 前端调用方需在 localStorage 预置管理面开发者凭据：
 *   - hottol_admin_key：系统开发者 AppId
 *   - hottol_admin_secret：系统开发者 Secret
 * 凭据缺失时返回 isAdminCredentialError 拒绝（页面据此展示「未配置管理密钥」引导，不崩溃）。
 * 安全提示：凭据存放于浏览器 localStorage，属前端可见；生产环境建议后续改为
 * 服务端代理转发（管理面签名不下发浏览器），本实现按「前端直连」最简路径落地。
 */

// 与后端 repository/utils/BaseUtils.go GetSigure 对齐的签名值序列化：
//   - 对象（map）值：后端 json.Marshal 会递归按键字母序输出，此处递归排序键后再 JSON.stringify（与 Go 字节一致）；
//   - 标量：对齐 Go fmt.Sprint（数字/字符串/布尔直接 String()）；
//   - 已知序列化约束（本版接受，规避方式：签名参数避免直接传数组 / null 值）：
//     a. 数组值：后端 %T 非 map → fmt.Sprint 输出 "[a b]"，本端 JSON.stringify 输出 ["a","b"]（字面不一致，判签失败）；
//     b. null 值：后端 fmt.Sprint(nil) 输出 "<nil>"，本端收敛为空串；
//     对象内部的数组 / null 由 json.Marshal 统一处理，两端输出一致，不受上述差异影响。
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
// 签名口径：本端仅以 bizContent 解包后的内部字段签名（即后端的 mode2）；
// mode1（对完整 {key,bizContent} 外层包签名）本端未实现；且后端 mode2 要求解包字段数 > 0
// （DeveloperSign.go:53-58），空参数任何口径都无法通过鉴权，故 AdminPost 对空参数直接拒绝。
// C07：bizContent 签名前额外注入 timestamp（Unix 秒）+ nonce（UUID/v4 或时间戳随机串），
// 供后端 ±5min 时间窗口 + Redis nonce 查重防重放校验使用（不进入页面可见业务字段）。
const getSigure = async (data, secret) => {
    var keys = Object.keys(data).sort();
    var parts = keys.map(function (k) { return k + '=' + toSignValue(data[k]); });
    var sigstring = parts.join('&');
    var enc = new TextEncoder();
    var keyData = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    var sig = await crypto.subtle.sign('HMAC', keyData, enc.encode(sigstring));
    var hex = Array.from(new Uint8Array(sig)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    return btoa(hex);
};

// 管理面 POST：封装 {key, bizContent} 请求体 + HMAC 签名头，其余响应判定与 HttpPost 一致。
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
    // T6.3 修复轮次：后端 mode2 要求 bizContent 解包字段数 > 0（DeveloperSign.go:53-58），
    // mode1 外层包签名本端也未实现，空参数必然 500。直接拒绝并给出明确提示，避免后续
    // 管理面页面踩「空参数静默 500」的坑。
    if (Object.keys(biz).length === 0) {
        return Promise.reject({
            message: '管理面请求参数不能为空',
        });
    }
    // C07: 加入 timestamp + nonce 防重放（后端 ±5min 窗口 + Redis nonce 查重）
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
export {GWAPI, HttpPostBlob, AdminPost, getSigure, clearSsoRedirectGuard}
