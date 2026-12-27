// OpenNext Cloudflare adapter config（默认平台）
// 构建：npm run opennext:cloudflare（npx @opennextjs/cloudflare build → .opennext/cloudflare/）
// 部署：npm run opennext:deploy:cloudflare（npx @opennextjs/cloudflare deploy）
// 自定义域：Cloudflare Dashboard → 你的 zone → Domains → 添加 console.hottol.com
//   → CNAME 指向 Cloudflare Workers 分配的域名（或开 Flexible SSL）→ 自动 HTTPS
import { defineCloudflareConfig } from '@opennextjs/cloudflare';

export default defineCloudflareConfig({
  // 静态资源走 Cloudflare Assets（.opennext/cloudflare/assets/）
  useUnstableCloudflareAssets: true,
});

// ============================================================
// 多平台切换说明（AWS / Vercel 可选）
// ============================================================
// AWS（OpenNext AWS adapter）：
//   pnpm add -D @opennextjs/aws
//   opennext.config.mjs 改 import { defineConfig } from '@opennextjs/aws'
//   + nodejsAdapter({ region: 'ap-east-1' })（CloudFront → S3 + Lambda）
//   构建：npx @opennextjs/aws build → 部署：aws s3 上传 + CloudFront 刷新
//
// Vercel（Next.js 原生，无需 OpenNext）：
//   直接用 Next.js 官方 Vercel 部署（next build + Vercel 自动）
//   自定义域：Vercel Dashboard → Project → Settings → Domains → 添加 console.hottol.com
//   → 按提示配 CNAME → 自动 HTTPS
//
// 平台选型决策：Cloudflare 默认（Workers + Assets，免运维），
// AWS/Vercel 按需切换（仅改 opennext.config.mjs import + package.json scripts）。
