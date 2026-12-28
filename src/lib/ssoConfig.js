// SSO 配置：graph 登录表单页 + devhub /sso 兑换页地址（Next.js 约定，NEXT_PUBLIC_* 暴露给浏览器）
// 对齐 docs/superpowers/extract/ssoConfig.js，import.meta.env.VITE_* → process.env.NEXT_PUBLIC_*
// 注意：CALLBACK_URL 在 Vercel/生产部署下必须用 NEXT_PUBLIC_SSO_URL 覆盖为 console.hottol.com/sso，
// 否则兑换会跳到 devhub.hottol.com/sso（不同源 → token 未写回本域 localStorage → 卡空白页）。

const isDev = process.env.NODE_ENV === 'development';

// 外部系统回跳补带 code：仅绝对 URL 处理；
// 相对路径（门户内部落地）保持现状，不经此函数。
export function appendSsoCode(url, code) {
  if (!url || !code) return url;
  if (!/^https?:\/\//i.test(url)) return url;
  const sep = url.indexOf('?') === -1 ? '?' : '&';
  return url + sep + 'code=' + encodeURIComponent(code);
}

export const SSO_CONFIG = {
  GRAPH_URL: isDev
    ? (process.env.NEXT_PUBLIC_SSO_GRAPH_URL || 'https://graph.hottol.com/sign')
    : 'https://graph.hottol.com/sign',
  // 登录回跳兑换页：优先 NEXT_PUBLIC_SSO_URL（Vercel 部署需设为本域 https://console.hottol.com/sso），
  // 缺省 devhub（仅 Vite dev / 旧门户场景）。
  CALLBACK_URL: process.env.NEXT_PUBLIC_SSO_URL
    ? process.env.NEXT_PUBLIC_SSO_URL
    : (isDev
        ? (process.env.NEXT_PUBLIC_SSO_URL_DEV || 'https://devhub.hottol.com/sso')
        : 'https://devhub.hottol.com/sso'),
};
