/**
 * Dimebia 支付平台集成
 * 文档: https://docs.dimebia.org/en/getting-started/intro
 */

import HttpPost from './request';

class DimebiaPayment {
  constructor(config) {
    this.config = {
      appId: config.appId || process.env.REACT_APP_DIMEBIA_APP_ID || '',
      secretKey: config.secretKey || process.env.REACT_APP_DIMEBIA_SECRET_KEY || '',
      apiUrl: config.apiUrl || 'https://api.dimebia.com/v1',
      ...config
    };
  }

  /**
   * 生成支付签名
   * @param {Object} params - 支付参数
   * @returns {string} 签名
   */
  generateSign(params) {
    const { secretKey } = this.config;
    const sortedKeys = Object.keys(params).sort();
    let signStr = '';
    for (const key of sortedKeys) {
      if (params[key] !== undefined && params[key] !== null) {
        signStr += `${key}=${params[key]}&`;
      }
    }
    signStr += `key=${secretKey}`;
    // 使用简单的MD5签名（实际项目中应使用更安全的签名算法）
    return this.md5(signStr);
  }

  /**
   * MD5 哈希
   */
  md5(string) {
    function md5cycle(x, k) {
      var a = x[0], b = x[1], c = x[2], d = x[3];
      a = fm(a, b, c, d, k[0], 7, -680876936); d = fm(d, a, b, c, k[1], 12, -389564586);
      c = fm(c, d, a, b, k[2], 17, 606105819); b = fm(b, c, d, a, k[3], 22, -1044525330);
      a = fm(a, b, c, d, k[4], 7, -176418897); d = fm(d, a, b, c, k[5], 12, 1200080426);
      c = fm(c, d, a, b, k[6], 17, -1473231341); b = fm(b, c, d, a, k[7], 22, -45705983);
      a = fm(a, b, c, d, k[8], 7, 1770035416); d = fm(d, a, b, c, k[9], 12, -1958414417);
      c = fm(c, d, a, b, k[10], 17, -42063); b = fm(b, c, d, a, k[11], 22, -1990404162);
      a = fm(a, b, c, d, k[12], 7, 1804603682); d = fm(d, a, b, c, k[13], 12, -40341101);
      c = fm(c, d, a, b, k[14], 17, -1502002290); b = fm(b, c, d, a, k[15], 22, 1236535329);
      a = gm(a, b, c, d, k[1], 5, -165796510); d = gm(d, a, b, c, k[6], 9, -1069501632);
      c = gm(c, d, a, b, k[11], 14, 643717713); b = gm(b, c, d, a, k[0], 20, -373897302);
      a = gm(a, b, c, d, k[5], 5, -701558691); d = gm(d, a, b, c, k[10], 9, 38016083);
      c = gm(c, d, a, b, k[15], 14, -660478335); b = gm(b, c, d, a, k[4], 20, -405537848);
      a = gm(a, b, c, d, k[9], 5, 568446438); d = gm(d, a, b, c, k[14], 9, -1019803690);
      c = gm(c, d, a, b, k[3], 14, -187363961); b = gm(b, c, d, a, k[8], 20, 1163531501);
      a = gm(a, b, c, d, k[13], 5, -1444681467); d = gm(d, a, b, c, k[2], 9, -51403784);
      c = gm(c, d, a, b, k[7], 14, 1735328473); b = gm(b, c, d, a, k[12], 20, -1926607734);
      a = hm(a, b, c, d, k[5], 4, -378558); d = hm(d, a, b, c, k[8], 11, -2022574463);
      c = hm(c, d, a, b, k[11], 16, 1839030562); b = hm(b, c, d, a, k[14], 23, -35309556);
      a = hm(a, b, c, d, k[1], 4, -1530992060); d = hm(d, a, b, c, k[4], 11, 1272893353);
      c = hm(c, d, a, b, k[7], 16, -155497632); b = hm(b, c, d, a, k[10], 23, -1094730640);
      a = hm(a, b, c, d, k[13], 4, 681279174); d = hm(d, a, b, c, k[0], 11, -358537222);
      c = hm(c, d, a, b, k[3], 16, -722521979); b = hm(b, c, d, a, k[6], 23, 76029189);
      a = hm(a, b, c, d, k[9], 4, -640364487); d = hm(d, a, b, c, k[12], 11, -421815835);
      c = hm(c, d, a, b, k[15], 16, 530742520); b = hm(b, c, d, a, k[2], 23, -995338651);
      a = im(a, b, c, d, k[0], 6, -198630844); d = im(d, a, b, c, k[7], 10, 1126891415);
      c = im(c, d, a, b, k[14], 15, -1416354905); b = im(b, c, d, a, k[5], 21, -57434055);
      a = im(a, b, c, d, k[12], 6, 1700485571); d = im(d, a, b, c, k[3], 10, -1894986606);
      c = im(c, d, a, b, k[10], 15, -1051523); b = im(b, c, d, a, k[1], 21, -2054922799);
      a = im(a, b, c, d, k[8], 6, 1873313359); d = im(d, a, b, c, k[15], 10, -30611744);
      c = im(c, d, a, b, k[6], 15, -1560198380); b = im(b, c, d, a, k[13], 21, 1309151649);
      a = im(a, b, c, d, k[4], 6, -145523070); d = im(d, a, b, c, k[11], 10, -1120210379);
      c = im(c, d, a, b, k[2], 15, 718787259); b = im(b, c, d, a, k[9], 21, -343485551);
      x[0] = add32(a, x[0]); x[1] = add32(b, x[1]); x[2] = add32(c, x[2]); x[3] = add32(d, x[3]);
    }
    function cmn(q, a, b, x, s, t) { a = add32(add32(a, q), add32(x, t)); return add32((a << s) | (a >>> (32 - s)), b); }
    function fm(a, b, c, d, x, s, t) { return cmn((b & c) | ((~b) & d), a, b, x, s, t); }
    function gm(a, b, c, d, x, s, t) { return cmn((b & d) | (c & (~d)), a, b, x, s, t); }
    function hm(a, b, c, d, x, s, t) { return cmn(b ^ c ^ d, a, b, x, s, t); }
    function im(a, b, c, d, x, s, t) { return cmn(c ^ (b | (~d)), a, b, x, s, t); }
    function md51(s) {
      var n = s.length, state = [1732584193, -271733879, -1732584194, 271733878], i;
      for (i = 64; i <= n; i += 64) {
        md5cycle(state, md5blk(s.substring(i - 64, i)));
      }
      s = s.substring(i - 64);
      var tail = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (i = 0; i < s.length; i++) tail[i >> 2] |= s.charCodeAt(i) << ((i % 4) << 3);
      tail[i >> 2] |= 0x80 << ((i % 4) << 3);
      if (i > 55) { md5cycle(state, tail); for (i = 0; i < 16; i++) tail[i] = 0; }
      tail[14] = n * 8;
      md5cycle(state, tail);
      return state;
    }
    function md5blk(s) {
      var md5blks = [], i;
      for (i = 0; i < 64; i += 4) {
        md5blks[i >> 2] = s.charCodeAt(i) + (s.charCodeAt(i + 1) << 8) + (s.charCodeAt(i + 2) << 16) + (s.charCodeAt(i + 3) << 24);
      }
      return md5blks;
    }
    function rhex(n) {
      var hex_chr = '0123456789abcdef';
      var s = '';
      var j = 0;
      for (; j < 4; j++) s += hex_chr.charAt((n >> (j * 8 + 4)) & 0x0f) + hex_chr.charAt((n >> (j * 8)) & 0x0f);
      return s;
    }
    function add32(a, b) { return (a + b) & 0xffffffff; }
    return md5rhex(md51(string)).toLowerCase();
  }

  /**
   * 创建支付订单
   * @param {Object} order - 订单信息
   * @param {string} order.orderId - 订单ID
   * @param {number} order.amount - 支付金额（分）
   * @param {string} order.description - 订单描述
   * @param {string} order.callbackUrl - 回调URL
   * @param {string} order.returnUrl - 返回URL
   * @returns {Promise<Object>} 支付信息
   */
  async createOrder(order) {
    const { appId, apiUrl } = this.config;
    
    const params = {
      app_id: appId,
      order_id: order.orderId,
      amount: order.amount,
      description: order.description,
      callback_url: order.callbackUrl,
      return_url: order.returnUrl,
      timestamp: Date.now(),
      nonce_str: this.generateNonce()
    };
    
    params.sign = this.generateSign(params);
    
    try {
      const response = await HttpPost(`${apiUrl}/orders/create`, params);
      return response.data;
    } catch (error) {
      console.error('Dimebia createOrder error:', error);
      throw error;
    }
  }

  /**
   * 查询订单状态
   * @param {string} orderId - 订单ID
   * @returns {Promise<Object>} 订单状态
   */
  async queryOrder(orderId) {
    const { appId, apiUrl } = this.config;
    
    const params = {
      app_id: appId,
      order_id: orderId,
      timestamp: Date.now(),
      nonce_str: this.generateNonce()
    };
    
    params.sign = this.generateSign(params);
    
    try {
      const response = await HttpPost(`${apiUrl}/orders/query`, params);
      return response.data;
    } catch (error) {
      console.error('Dimebia queryOrder error:', error);
      throw error;
    }
  }

  /**
   * 关闭订单
   * @param {string} orderId - 订单ID
   * @returns {Promise<Object>} 关闭结果
   */
  async closeOrder(orderId) {
    const { appId, apiUrl } = this.config;
    
    const params = {
      app_id: appId,
      order_id: orderId,
      timestamp: Date.now(),
      nonce_str: this.generateNonce()
    };
    
    params.sign = this.generateSign(params);
    
    try {
      const response = await HttpPost(`${apiUrl}/orders/close`, params);
      return response.data;
    } catch (error) {
      console.error('Dimebia closeOrder error:', error);
      throw error;
    }
  }

  /**
   * 发起支付（获取支付链接或二维码）
   * @param {string} orderId - 订单ID
   * @returns {Promise<Object>} 支付信息（包含支付链接或二维码URL）
   */
  async initiatePayment(orderId) {
    const { apiUrl } = this.config;
    
    try {
      const response = await HttpPost(`${apiUrl}/payments/init`, { order_id: orderId });
      return response.data;
    } catch (error) {
      console.error('Dimebia initiatePayment error:', error);
      throw error;
    }
  }

  /**
   * 生成随机字符串
   */
  generateNonce() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  }

  /**
   * 验证回调签名
   * @param {Object} data - 回调数据
   * @returns {boolean} 签名是否有效
   */
  verifyCallback(data) {
    const { secretKey } = this.config;
    const sign = data.sign;
    delete data.sign;
    const generatedSign = this.generateSign(data);
    return sign === generatedSign;
  }
}

// 导出单例
let dimebiaInstance = null;

export const getDimebiaClient = (config) => {
  if (!dimebiaInstance && config) {
    dimebiaInstance = new DimebiaPayment(config);
  }
  return dimebiaInstance;
};

export default DimebiaPayment;
