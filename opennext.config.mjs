// OpenNext Cloudflare adapter config
// 构建：npx @opennextjs/cloudflare build（生成 .opennext/cloudflare/）
// 部署：npx @opennextjs/cloudflare deploy
import { defineCloudflareConfig } from '@opennextjs/cloudflare';

export default defineCloudflareConfig({
  // 静态资源走 Cloudflare Assets（.opennext/cloudflare/assets/）
  useUnstableCloudflareAssets: true,
});
