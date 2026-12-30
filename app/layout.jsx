import "./globals.css";
import Script from "next/script";
import { Providers } from "@/app/providers";

export const metadata = {
  title: "HOTTOL 皓图致远",
  description: "HOTTOL 皓图致远 · 云开发aaas(接口即服务)",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/logo192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon.ico", sizes: "32x32", type: "image/x-icon" },
    ],
  },
};

// 根布局：Provider 栈（HeroUI I18n+Toast / React Query / Auth / Tenant）
// Laker i18n IIFE 经 next/script 注入（beforeInteractive，head 同步加载，保证首屏可用）
// children 为路由组 (public)/(portal)/(dev)/(user)/(admin) 渲染出口
export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN" className="dark" data-theme="dark">
      <head>
        <Script
          src="/vendor/laker-translation.iife.js"
          strategy="beforeInteractive"
        />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
