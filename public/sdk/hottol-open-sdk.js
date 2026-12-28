/*!
 * Hottol Open SDK v1.0.0
 * 统一接入 HOTTOL Open Platform（管理面 HMAC 签名 / Open API）
 * 浏览器与 Node 18+ 可用（使用 Web Crypto API）。
 *
 * 用法：
 *   const client = new HottolSDK.Client({
 *     baseUrl: 'https://api.hottol.com/iam',
 *     gwBaseUrl: 'https://api.hottol.com/op',
 *     key: 'YOUR_KEY',
 *     secret: 'YOUR_SECRET',
 *     tenantId: '10001',
 *   });
 *   const res = await client.adminPost('/admin/alert/rule/list', { pageNumber: 1, pageSize: 20 });
 *   const languages = await client.openPost('/open/language/list', {});
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.HottolSDK = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function sortObjectKeys(obj) {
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

  function toSignValue(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') return JSON.stringify(sortObjectKeys(v));
    return String(v);
  }

  function toHex(buffer) {
    return Array.from(new Uint8Array(buffer)).map(function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('');
  }

  // HMAC-SHA256(secret, 参数按 key 字典序 k=v 用 & 连接) → hex → base64
  async function getSignature(data, secret) {
    var keys = Object.keys(data || {}).sort();
    var signString = keys.map(function (k) { return k + '=' + toSignValue(data[k]); }).join('&');
    var enc = new TextEncoder();
    var cryptoApi = (typeof globalThis !== 'undefined' && globalThis.crypto) ? globalThis.crypto : null;
    if (!cryptoApi || !cryptoApi.subtle) {
      throw new Error('Web Crypto API is required for HMAC signing');
    }
    var keyData = await cryptoApi.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    var sig = await cryptoApi.subtle.sign('HMAC', keyData, enc.encode(signString));
    var hex = toHex(sig);
    if (typeof btoa === 'function') return btoa(hex);
    if (typeof Buffer !== 'undefined') return Buffer.from(hex, 'utf8').toString('base64');
    throw new Error('No base64 encoder available');
  }

  function createNonce() {
    if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.randomUUID) {
      return globalThis.crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function Client(options) {
    options = options || {};
    this.baseUrl = String(options.baseUrl || 'https://api.hottol.com/iam').replace(/\/+$/, '');
    this.gwBaseUrl = String(options.gwBaseUrl || 'https://api.hottol.com/op').replace(/\/+$/, '');
    this.key = options.key || '';
    this.secret = options.secret || '';
    this.tenantId = options.tenantId || '';
    this.fetchImpl = options.fetch || (typeof fetch !== 'undefined' ? fetch : null);
  }

  Client.prototype._headers = function (extra) {
    var headers = Object.assign({ 'Content-Type': 'application/json' }, extra || {});
    if (this.tenantId) headers['X-Tenant-Id'] = String(this.tenantId);
    return headers;
  };

  Client.prototype._request = async function (url, options) {
    if (!this.fetchImpl) throw new Error('fetch is not available in this environment');
    var res = await this.fetchImpl(url, options);
    var text = await res.text();
    var data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
    if (!res.ok) {
      var err = new Error((data && (data.msg || data.message)) || ('HTTP ' + res.status));
      err.status = res.status;
      err.body = data;
      throw err;
    }
    return data;
  };

  // 管理面 /admin/* 签名请求：{key, bizContent=JSON(参数+timestamp+nonce)} + Authorization 签名头
  Client.prototype.adminPost = async function (path, params) {
    if (!this.key || !this.secret) throw new Error('key and secret are required for adminPost');
    var biz = Object.assign({}, params || {});
    if (Object.keys(biz).length === 0) throw new Error('params cannot be empty');
    biz.timestamp = Math.floor(Date.now() / 1000);
    biz.nonce = createNonce();
    var sign = await getSignature(biz, this.secret);
    var url = path.indexOf('http') === 0 ? path : this.baseUrl + (path.charAt(0) === '/' ? path : '/' + path);
    return this._request(url, {
      method: 'POST',
      headers: this._headers({ Authorization: sign }),
      body: JSON.stringify({ key: this.key, bizContent: JSON.stringify(biz) }),
    });
  };

  // Open / 网关公开接口（如 /open/language/list）
  Client.prototype.openPost = async function (path, params) {
    var url = path.indexOf('http') === 0 ? path : this.gwBaseUrl + (path.charAt(0) === '/' ? path : '/' + path);
    return this._request(url, {
      method: 'POST',
      headers: this._headers(),
      body: JSON.stringify(params || {}),
    });
  };

  return {
    version: '1.0.0',
    Client: Client,
    getSignature: getSignature,
    sortObjectKeys: sortObjectKeys,
    toSignValue: toSignValue,
  };
});
