/** @type {import('next').NextConfig} */
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig = {
  reactStrictMode: true,
  // Vercel 原生 Next.js 部署（无需 output:standalone；OpenNext Cloudflare/AWS 场景才需 standalone，
  // 见 docs/superpowers/deployment.md §4/§5 切换说明）。standalone 的 outputFileTracing 会在
  // copy 阶段假设每个 page 都有 _client-reference-manifest.js，对纯服务端占位页报 ENOENT。
  transpilePackages: ['@heroui/react', 'framer-motion'],
  // @ alias 必须在 Next.js 构建期显式配置：jsconfig.json 的 paths 只对 IDE 生效，
  // webpack/turbopack 不读 jsconfig。缺此别名时 `import { Providers } from '@/app/providers'`
  // 等 @/* 导入无法解析 → Providers 组件实际未挂载 → 整棵路由 children 子树渲染为空（首页空白根因）。
  webpack: (config) => {
    config.resolve.alias['@'] = path.resolve(__dirname, 'src');
    return config;
  },
};

export default nextConfig;
