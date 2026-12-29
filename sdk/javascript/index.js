/**
 * HOTTOL Open SDK (JavaScript / TypeScript)
 * 统一接入 HOTTOL Open Platform：Admin HMAC 签名 / Open 网关 / AppToken 业务接口
 */

export class HottolError extends Error {
  constructor(message, options) {
    super(message || 'Hottol SDK error');
    this.name = 'HottolError';
    options = options || {};
    this.status = options.status || 0;
    this.code = options.code !== undefined ? options.code : null;
    this.body = options.body !== undefined ? options.body : null;
  }
}

export function sortObjectKeys(obj) {
  if (Array.isArray(obj)) {
    return obj.map(function (v) { return v && typeof v === 'object' ? sortObjectKeys(v) : v; });
  }
  if (!obj || typeof obj !== 'object') return obj;
  var sorted = {};
  Object.keys(obj).sort().forEach(function (k) {
    var v = obj[k];
    sorted[k] = v && typeof v === 'object' ? sortObjectKeys(v) : v;
  });
  return sorted;
}

export function toSignValue(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return JSON.stringify(sortObjectKeys(v));
  return String(v);
}

function toBase64(text) {
  if (typeof btoa === 'function') return btoa(text);
  if (typeof Buffer !== 'undefined') return Buffer.from(text, 'utf8').toString('base64');
  throw new Error('No base64 encoder available');
}

function createNonce() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// 参数按 key 字典序 k=v 用 & 连接 → HMAC-SHA256(secret) → hex → base64
export async function getSignature(data, secret) {
  var keys = Object.keys(data || {}).sort();
  var signString = keys.map(function (k) { return k + '=' + toSignValue(data[k]); }).join('&');
  var cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : null;
  if (!cryptoApi || !cryptoApi.subtle) throw new Error('Web Crypto API is required');
  var enc = new TextEncoder();
  var keyData = await cryptoApi.subtle.importKey(
    'raw',
    enc.encode(String(secret || '')),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  var sig = await cryptoApi.subtle.sign('HMAC', keyData, enc.encode(signString));
  var hex = Array.from(new Uint8Array(sig)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  return toBase64(hex);
}

export async function verifySignature(data, signature, secret) {
  var expected = await getSignature(data, secret);
  return expected === signature;
}

export class HottolClient {
  constructor(options) {
    options = options || {};
    this.baseUrl = String(options.baseUrl || 'https://api.hottol.com/iam').replace(/\/+$/, '');
    this.gwBaseUrl = String(options.gwBaseUrl || 'https://api.hottol.com/op').replace(/\/+$/, '');
    this.key = options.key || '';
    this.secret = options.secret || '';
    this.token = options.token || '';
    this.tenantId = options.tenantId || '';
    this.timeoutMs = options.timeoutMs || 30000;
    this.throwOnError = options.throwOnError !== false;
    this.fetchImpl = options.fetch || (typeof fetch !== 'undefined' ? fetch.bind(globalThis) : null);
  }

  setToken(token) { this.token = token || ''; return this; }
  setTenantId(tenantId) { this.tenantId = tenantId || ''; return this; }
  setCredentials(key, secret) { this.key = key || ''; this.secret = secret || ''; return this; }

  sign(data) { return getSignature(data, this.secret); }

  _headers(extra) {
    var headers = Object.assign({ 'Content-Type': 'application/json' }, extra || {});
    if (this.tenantId) headers['X-Tenant-Id'] = String(this.tenantId);
    return headers;
  }

  async _request(url, options, opts) {
    if (!this.fetchImpl) throw new HottolError('fetch is not available in this environment');
    opts = opts || {};
    var timeoutMs = opts.timeoutMs || this.timeoutMs;
    var controller = null;
    var timer = null;
    if (typeof AbortController !== 'undefined' && timeoutMs > 0) {
      controller = new AbortController();
      timer = setTimeout(function () { controller.abort(); }, timeoutMs);
      options = Object.assign({}, options, { signal: controller.signal });
    }
    var res;
    try {
      res = await this.fetchImpl(url, options);
    } catch (err) {
      if (err && err.name === 'AbortError') throw new HottolError('Request timeout', { status: 0 });
      throw new HottolError((err && err.message) || 'Network error', { status: 0 });
    } finally {
      if (timer) clearTimeout(timer);
    }
    var text = await res.text();
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      throw new HottolError((data && (data.msg || data.message)) || ('HTTP ' + res.status), {
        status: res.status,
        body: data,
      });
    }
    var throwOnError = opts.throwOnError !== undefined ? opts.throwOnError : this.throwOnError;
    if (throwOnError && data && typeof data === 'object' && typeof data.code === 'number' && data.code !== 200) {
      throw new HottolError(data.msg || data.message || ('API error ' + data.code), {
        status: res.status,
        code: data.code,
        body: data,
      });
    }
    return data;
  }

  // 管理面 /admin/*：{key, bizContent=JSON(参数+timestamp+nonce)} + Authorization HMAC
  async adminPost(path, params, opts) {
    if (!this.key || !this.secret) throw new HottolError('key and secret are required for adminPost');
    var biz = Object.assign({}, params || {});
    if (Object.keys(biz).length === 0) throw new HottolError('params cannot be empty');
    biz.timestamp = Math.floor(Date.now() / 1000);
    biz.nonce = createNonce();
    var signature = await getSignature(biz, this.secret);
    var url = /^https?:\/\//.test(path) ? path : this.baseUrl + (path.charAt(0) === '/' ? path : '/' + path);
    return this._request(
      url,
      {
        method: 'POST',
        headers: this._headers({ Authorization: signature }),
        body: JSON.stringify({ key: this.key, bizContent: JSON.stringify(biz) }),
      },
      opts
    );
  }

  // 开放网关 /op/open/*（公开接口）
  async openPost(path, params, opts) {
    var url = /^https?:\/\//.test(path) ? path : this.gwBaseUrl + (path.charAt(0) === '/' ? path : '/' + path);
    return this._request(
      url,
      { method: 'POST', headers: this._headers(), body: JSON.stringify(params || {}) },
      opts
    );
  }

  // 业务接口（AppToken 登录态）
  async post(path, params, opts) {
    var url = /^https?:\/\//.test(path) ? path : this.baseUrl + (path.charAt(0) === '/' ? path : '/' + path);
    var extra = {};
    if (this.token) extra.Authorization = 'AppToken ' + this.token;
    return this._request(
      url,
      { method: 'POST', headers: this._headers(extra), body: JSON.stringify(params || {}) },
      opts
    );
  }

  // 常用便捷方法
  getLanguages(opts) { return this.openPost('/open/language/list', {}, opts); }
  getCountries(opts) { return this.openPost('/open/country/list', {}, opts); }
  getCurrencies(opts) { return this.openPost('/open/currency/list', {}, opts); }
  getCurrentUser(opts) { return this.post('/system/user/current', {}, opts); }
  getUserMenu(opts) { return this.post('/system/user/menu/list', {}, opts); }
  sendSms(params, opts) { return this.post('/merchant/sms/send', params, opts); }
  sendEmail(params, opts) { return this.post('/merchant/ses/send', params, opts); }
}

export default HottolClient;
