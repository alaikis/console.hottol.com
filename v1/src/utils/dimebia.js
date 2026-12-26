/**
 * Dimebia 支付平台集成
 * 文档: https://docs.dimebia.org/en/getting-started/intro
 * 
 * 安全改进: secretKey 不再暴露在前端，签名由后端完成
 */

import HttpPost from './request';

class DimebiaPayment {
  constructor(config) {
    this.config = {
      appId: config.appId || process.env.REACT_APP_DIMEBIA_APP_ID || '',
      apiUrl: config.apiUrl || 'https://api.dimebia.com/v1',
      ...config
    };
    // 注意: secretKey 不再存储在前端，签名由后端完成
  }

  /**
   * 创建支付订单（签名由后端完成）
   * @param {Object} order - 订单信息
   * @param {string} order.orderId - 订单ID
   * @param {number} order.amount - 支付金额（元）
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
      // 注意: sign 参数由后端生成，前端不传递
    };
    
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
   * @returns {Promise<Object>} 支付信息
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
   * 验证回调签名（后端完成，前端只接收结果）
   * @deprecated 签名验证应由后端完成
   */
  verifyCallback(data) {
    // 前端不再进行签名验证，由后端返回验证结果
    return data.valid === true;
  }

  /**
   * 生成随机字符串
   */
  generateNonce() {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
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
