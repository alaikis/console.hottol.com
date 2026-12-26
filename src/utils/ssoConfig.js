const isDev = process.env.NODE_ENV === 'development';

// 外部系统回跳补带 code：仅绝对 URL 处理；
// 相对路径（/Self/corp/info 等门户内部落地）保持现状，不经此函数。
// 背景：devhub /sso 兑换成功后直跳 redirectUrl 曾丢失 code，
// 导致 ec.alaikis.com 等外部系统登录无法完成（后端白名单直跳已上线为主路径，
// 本函数为仍经 devhub 中间页流量的兜底）。
export function appendSsoCode(url, code) {
  if (!url || !code) return url
  if (!/^https?:\/\//i.test(url)) return url
  var sep = url.indexOf('?') === -1 ? '?' : '&'
  return url + sep + 'code=' + encodeURIComponent(code)
}

export const SSO_CONFIG = {
  GRAPH_URL: isDev
    ? (process.env.NEXT_PUBLIC_SSO_GRAPH_URL || "https://graph.hottol.com/sign")
    : "https://graph.hottol.com/sign",
  CALLBACK_URL: isDev
    ? (process.env.NEXT_PUBLIC_SSO_URL || "https://devhub.hottol.com/sso")
    : "https://devhub.hottol.com/sso",
};