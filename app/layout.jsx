import "./globals.css";
import { Providers } from "@/app/providers";

export const metadata = {
  title: "HOTTOL IAM 门户",
  description: "HOTTOL 河图洛书 · 云平台管理控制台（IAM）",
};

// 根布局：Provider 栈（HeroUI I18n+Toast / React Query / Auth / Tenant）
// children 为路由组 (public)/(portal)/(dev)/(user)/(admin) 渲染出口
export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
