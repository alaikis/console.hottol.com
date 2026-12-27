// middleware.ts — 边缘登录门禁（cookie appToken）
// 业务路由缺 cookie → 302 /sso?redirectUrl=...；/api/* 缺 token → 200 {code:900}
// 公开白名单：/sso /login /no-permission /vendor /_next /favicon /not-found
// 鉴权源仍为 localStorage.appToken（向后兼容硬约束），cookie 仅做边缘判断
// （SSO 兑换成功处 mirrorAppTokenToCookie 同步写 cookie，见 src/lib/auth.js 扩展）

import { NextRequest, NextResponse } from "next/server";

const PUBLIC_PREFIXES = [
  "/sso",
  "/login",
  "/no-permission",
  "/vendor",
  "/_next",
  "/favicon",
  "/_not-found",
];

function isPublic(pathname) {
  return PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
}

export function middleware(req) {
  var pathname = req.nextUrl.pathname;
  if (isPublic(pathname)) {
    return NextResponse.next();
  }

  var token = req.cookies.get("appToken")?.value;

  // API 路由：缺 token 回落 {code:900}（与 apigate 900 认证语义对齐，前端据此跳 SSO）
  if (pathname.startsWith("/api/")) {
    if (!token) {
      return NextResponse.json(
        { ok: false, success: false, code: 900, msg: "未登录" },
        { status: 200 }
      );
    }
    return NextResponse.next();
  }

  // 业务路由：缺 token 302 到 /sso?redirectUrl=...
  if (!token) {
    var url = new URL("/sso?redirectUrl=" + encodeURIComponent(pathname), req.url);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// 按实际 URL 前缀拦截（路由组命名空间不影响 URL）
export const config = {
  matcher: [
    "/api/:path*",
    "/user/:path*",
    "/devops/:path*",
    "/calc/:path*",
    "/report/:path*",
    "/files/:path*",
    "/network/:path*",
    "/comm/:path*",
    "/grant/:path*",
    "/applications/:path*",
    "/manage/:path*",
    "/case/:path*",
    "/corp/:path*",
    "/order/:path*",
    "/finance/:path*",
  ],
};
