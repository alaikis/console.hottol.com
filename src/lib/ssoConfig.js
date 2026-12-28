// SSO 配置：graph 登录表单页 + 门户 /sso 兑换页地址（Next.js 约定，NEXT_PUBLIC_* 暴露给浏览器）
// 对齐 docs/superpowers/extract/ssoConfig.js，import.meta.env.VITE_* → process.env.NEXT_PUBLIC_*
//
// 域名自适应（双源共存）：
//   门户按部署域回跳本域兑换页——console.hottol.com → console.hottol.com/sso，
//   devhub.hottol.com（旧版未迁移）→ devhub.hottol.com/sso。后端 graph.hottol.com 按
//   发起方 redirectUrl 原样回跳，故前端只需在 SSO 跳转/回跳时把「本域绝对地址」作为
//   redirectUrl 传后端，后端即按同域回跳，实现 console/devhub 各自闭环。
//   旧版 devhub 仍跑 Vite 旧门户，未迁移；待新版测试通过后，devhub 可切换为同一代码
//   （NEXT_PUBLIC_SSO_URL 缺省即当前域 /sso，无需再改代码）。

const isDev = process.env.NODE_ENV === 'development';

// 取当前门户 origin（浏览器环境）；SSR 期回落到 NEXT_PUBLIC_APP_ORIGIN / devhub 缺省。
export function getPortalOrigin() {
  if (typeof window !== 'undefined' && window.location && window.location.origin) {
    return window.location.origin;
  }
  return (
    (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_APP_ORIGIN) ||
    'https://devhub.hottol.com'
  );
}

// 本域 /sso 兑换页绝对地址（域名自适应 + 可选 NEXT_PUBLIC_SSO_URL 覆盖）
export function getSsoCallbackUrl() {
  if (typeof process !== 'undefined' && process.env && process.env.NEXT_PUBLIC_SSO_URL) {
    return process.env.NEXT_PUBLIC_SSO_URL;
  }
  return getPortalOrigin() + '/sso';
}

// 外部系统回跳补带 code：仅绝对 URL 处理；
// 相对路径（门户内部落地）保持现状，不经此函数。
export function appendSsoCode(url, code) {
  if (!url || !code) return url;
  if (!/^https?:\/\//i.test(url)) return url;
  const sep = url.indexOf('?') === -1 ? '?' : '&';
  return url + sep + 'code=' + encodeURIComponent(code);
}

export const SSO_CONFIG = {
  // 登录表单页：graph 按 redirectUrl 回跳（redirectUrl 传本域绝对地址则回本域，
  // 旧版 devhub 与新版 console 各自闭环，无需后端区分域名）
  GRAPH_URL: isDev
    ? (process.env.NEXT_PUBLIC_SSO_GRAPH_URL || 'https://graph.hottol.com/sign')
    : 'https://graph.hottol.com/sign',
  // 登录回跳兑换页：缺省为「当前门户域 /sso」（域名自适应）；
  // 如需固定某域可显式设 NEXT_PUBLIC_SSO_URL 覆盖。
  CALLBACK_URL: isDev
    ? (process.env.NEXT_PUBLIC_SSO_URL || 'https://devhub.hottol.com/sso')
    : getSsoCallbackUrl(),
};
