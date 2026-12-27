/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // OpenNext 多平台部署（Cloudflare/AWS）需要 Node 运行时特性；Turbopack 开发加速
  output: 'standalone',
  // 旧页面（HeroUI 函数组件）走 transpile，避免 CJS/ESM 互操作
  transpilePackages: ['@heroui/react', 'framer-motion'],
  experimental: {
    // React Query v5 需 react 19 的 useSyncExternalStore，Next 15 已内置
  },
};

export default nextConfig;
