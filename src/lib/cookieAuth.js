// cookieAuth.js — appToken cookie 镜像（供 Next.js 边缘 middleware 读取）
// 鉴权源仍为 localStorage.appToken（向后兼容硬约束），cookie 仅做边缘判断。
// SSO 兑换成功处调用 mirrorAppTokenToCookie 同步写 cookie；登出调用 clearAppTokenCookie。
'use client';

const COOKIE_NAME = 'appToken';
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 天，与后端 JWT 有效期对齐

function isBrowser() {
  return typeof document !== 'undefined' && typeof window !== 'undefined';
}

// SSO 兑换成功后调用：把 appToken 镜像写入 cookie（SameSite=Lax，浏览器可访问）
export function mirrorAppTokenToCookie(appToken) {
  if (!isBrowser() || !appToken) return;
  var secure = window.location.protocol === 'https:' ? ';secure' : '';
  document.cookie =
    COOKIE_NAME + '=' + encodeURIComponent(appToken) +
    ';path=/;SameSite=Lax;max-age=' + COOKIE_MAX_AGE + secure;
}

// 登出时调用：清除 cookie（与 clearSsoRedirectGuard 同口径，避免残留）
export function clearAppTokenCookie() {
  if (!isBrowser()) return;
  document.cookie = COOKIE_NAME + '=;path=/;SameSite=Lax;max-age=0';
}

export { COOKIE_NAME };
