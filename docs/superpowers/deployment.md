# console.hottol.com 多平台部署说明（OpenNext）

> 本文件对应 `refactor-vite-oxc-heroui` tasks.md Section 6（6.1/6.2/6.3）。
> 默认平台 **Cloudflare**（Workers + Assets，免运维），AWS / Vercel 可选切换。

## 1. 构建产物

| 平台 | 构建命令 | 产物 | 部署目标 |
|------|---------|------|---------|
| Cloudflare（默认） | `npm run opennext:cloudflare` | `.opennext/cloudflare/` | Cloudflare Workers + Assets |
| AWS | `npx @opennextjs/aws build` | `.opennext/aws/` | S3 + CloudFront + Lambda |
| Vercel | `next build`（Next.js 原生） | `.next/` | Vercel 边缘网络 |

## 2. 本地验证（部署前门禁）

```bash
# 全路由编译
npm run build          # next build（57 路由 + Middleware）

# Cloudflare adapter 构建
npm run opennext:cloudflare   # 生成 .opennext/cloudflare/

# 本地起 dev 验证登录流
npm run dev           # next dev --turbopack
# → 访问 http://localhost:3000/sso（公开白名单，无需 cookie）
# → 兑换 token 后访问 /user/manage（middleware cookie 门禁，缺 cookie 302 /sso）
```

## 3. Cloudflare 部署（默认）

### 3.1 首次部署

```bash
# 需已安装 wrangler + 登录 Cloudflare 账号
npm run opennext:cloudflare
npx @opennextjs/cloudflare deploy
```

`wrangler.jsonc`（项目根）需声明：

```jsonc
{
  "name": "iam-hottol",
  "compatibility_date": "2026-01-01",
  "assets": { "binding": "ASSETS", "directory": "./.opennext/cloudflare/assets" },
  "vars": {
    "API_URL": "https://api.hottol.com/iam",
    "GW_API_URL": "https://api.hottol.com/gw",
    "SSO_URL": "https://iam.hottol.com/sso",
    "APP_ORIGIN": "https://console.hottol.com"
  }
}
```

> 环境变量映射：`process.env.NEXT_PUBLIC_*`（request.js/apis.js）读取 `.env.production`，
> 构建时由 Next.js 内联；运行期 Workers vars 兜底。

### 3.2 自定义域 console.hottol.com

1. Cloudflare Dashboard → 选择 zone（hottol.com 或子 zone）
2. **DNS Records** → 添加：
   - `console` A/AAAA → `104.18.32.0`（Cloudflare 代理 IP，灰云开启）
   - 或 `console` CNAME → `<worker>.workers.dev`
3. **SSL/TLS → 边缘证书** → 自动签发（Let's Encrypt），无需手动
4. **Workers → `<worker>` → 设置 → 触发器 → 域** → 添加 `console.hottol.com`
5. 验证：`https://console.hottol.com/sso` 返回 200 + Laker IIFE 注入的 head

### 3.3 后续更新

```bash
npm run opennext:cloudflare
npx @opennextjs/cloudflare deploy    # 滚动更新，零停机
```

## 4. AWS 切换（可选）

```bash
pnpm add -D @opennextjs/aws
# 改 opennext.config.mjs import → '@opennextjs/aws'，加 nodejsAdapter({ region })
npx @opennextjs/aws build
# 部署：aws s3 sync .opennext/aws dist/ + CloudFront 配置 S3 源 + Lambda@edge
# 自定义域：CloudFront 行为 → 查看器协议策略 HTTPS + 域 console.hottol.com
#          → ACM 申请证书（us-east-1）→ 绑定到 CloudFront 分布
```

## 5. Vercel 切换（可选）

```bash
# 无需 OpenNext，Next.js 原生
# 1. Vercel Dashboard → New Project → 导入仓库
# 2. Framework Preset: Next.js（自动识别 next.config.mjs）
# 3. 环境变量：NEXT_PUBLIC_API_URL 等（Settings → Environment Variables）
# 4. 自定义域：Settings → Domains → 添加 console.hottol.com
#    → Vercel 指示 CNAME 指向 vercel.app → 自动 HTTPS
# 构建命令留空（默认 next build），输出目录留空（默认 .next）
```

## 6. 部署验证清单（6.3）

部署后逐条实测：

- [ ] 全路由可达：`/sso` `/login` `/no-permission` 404（公开白名单，无 cookie 可访问）
- [ ] 业务路由刷新不 404：`/user/manage` `/devops/sms/sign` `/manage/tenant` 刷新均 200（OpenNext 兜底）
- [ ] 登录流：无 cookie 访问 `/user/manage` → 307 `/sso?redirectUrl=...` → 兑换 → 回跳
- [ ] 鉴权流：cookie appToken 存在但过期 → 900 → 拦截器 302 /sso（重新登录）
- [ ] 管理面：`/manage/*` 缺 `hottol_admin_key/secret` → 渲染 AdminCredGuard 引导态（不崩溃）
- [ ] i18n：Header 语言切换 zh_CN↔en_US 写 lanCode + Laker setLocale（首屏 IIFE 已加载）
- [ ] 流式 SSR：curl 首屏 HTML 分段（外壳先到，内容后补）

> 验证命令（部署后）：
> ```bash
> curl -I https://console.hottol.com/sso                  # 期望 200
> curl -I https://console.hottol.com/user/manage          # 无 cookie 期望 307
> curl -s https://console.hottol.com/sso | grep LakerTranslation   # 期望 head 含 IIFE script
> ```

## 7. 回滚

- 远程 `v1` 分支（d565bc0）= 干净 Vite 快照，可一键回滚（`git checkout v1` + 重新构建）
- Cloudflare：Workers → 版本历史 → 回滚到上一版本
- 控制台域名回切：删 `console` DNS 记录即可停用
