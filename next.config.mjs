/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Vercel 原生 Next.js 部署（无需 output:standalone；OpenNext Cloudflare/AWS 场景才需 standalone，
  // 见 docs/superpowers/deployment.md §4/§5 切换说明）。standalone 的 outputFileTracing 会在
  // copy 阶段假设每个 page 都有 _client-reference-manifest.js，对纯服务端占位页报 ENOENT。
  transpilePackages: ['@heroui/react', 'framer-motion'],
};

export default nextConfig;
