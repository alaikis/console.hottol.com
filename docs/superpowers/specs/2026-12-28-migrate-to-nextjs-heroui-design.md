---
impetus_change: migrate-to-nextjs-heroui
role: technical-design
canonical_spec: openspec
archived-with: 2026-12-28-migrate-to-nextjs-heroui
status: final
---

# Design: migrate-to-nextjs-heroui

## 0. 目标与边界

把 HOTTOL IAM 门户从 Vite 5 SPA 迁到 **Next.js 15 App Router + React 19 + HeroUI + Laker i18n**：

- 以 `app/` 文件系统路由接管全部业务路由，保留登录态、租户头、API 信封、管理面 HMAC 语义零破坏。
- 流式 SSR 只负责外壳与骨架，数据获取仍在客户端（React Query / axios），不做全量服务端数据改造。
- 存量 `v1/`（Vite 实现）+ git 基线 `d565bc0` 作为可回滚备份；旧功能（翻译服务、工作流）已删除且不回滚。
- 存量 `login-verification` 能力保持不变。

## 1. 技术选型

| 层 | 选型 | 说明 |
|----|------|------|
| 框架 | Next.js 15.5.31 App Router（Turbopack） | 文件路由 + Server/Client 组件边界 |
| 运行时 | React 19.2.8、react-dom 19.2.8 | 与 Next 15 匹配 |
| UI | HeroUI 3.2.9（`@heroui/react`） | 全量页面重写为函数组件 + HeroUI；antd 已移除 |
| 状态/数据 | `@tanstack/react-query` v5 | `useQuery`/`useMutation`，staleTime 30s、retry 1 |
| 请求 | axios 1.19.0 单实例 | `src/lib/request.js` 保留 `HttpPost/GWPost/AdminPost` |
| 设计体系 | unslop 墨黑商务 token | `app/globals.css` + `src/styles/design-tokens.css` |
| 多语言 | LakerTranslation IIFE（e2c-cms 同源 token/senseId） | `src/lib/i18n/t`、`useT`、`setLocale` |
| 构建校验 | oxc 作独立 lint CLI | `pnpm lint = oxc check .`，不进 Next 构建管线 |
| 测试 | vitest + jsdom | `src/__tests__/` 存量回归 |

## 2. 路由与布局结构

```
app/
  layout.jsx                    # <html>/<body> + Providers（HeroUI I18n/QueryClient/Auth/Tenant/Laker）+ 全局 CSS + Suspense 骨架
  page.jsx                      # / 工作台 Home（'use client' + React Query + HeroUI）
  not-found.jsx                 # 404
  (public)/                     # 免鉴权
    layout.jsx
    sso/page.jsx                # /sso 兑换 code -> appToken（写 localStorage + 镜像 cookie）
    login/page.jsx              # /login -> /sso 重定向
    no-permission/page.jsx      # 403
  (portal)/                     # 需登录（共享 Header 壳 + 侧栏）
    layout.jsx
    (dev)/...                   # 平台/云服务域（原 dev 语义）
    (devops)/devops/...         # sms / ses / storage
    (calc)/calc|report|files... # scheduler / backup / report / xls
    (network)/network|comm/...  # inp / msg-push
    (grant)/grant|applications... # 授权 / 开发者应用
    (user)/user|case|corp/...   # IAM / eiam / finance / workorder / corp/info
  (admin)/                      # 平台管理（superUser 门禁）
    layout.jsx
    manage/...                  # org/tenant/developer/rbac/system/package/quota/usage/alert/billing/statement（13 页 + 审计占位）
middleware.ts                   # 边缘 cookie 门禁
next.config.mjs                 # transpilePackages + @ 别名
```

- 路由组目录名不参与 URL；`(dev)` 嵌套在 `(portal)` 内共享 Header/侧栏；`(admin)` 独立布局。
- 每页 `'use client'` 函数组件 + hooks；6 个原嵌套布局改为 Next 嵌套 `layout.jsx`。
- `@/*` 别名经 `next.config.mjs` webpack alias 显式配置（jsconfig 仅 IDE 用）。

## 3. 认证与数据流

```
浏览器
  └─ middleware.ts（cookie appToken 存在性）
       ├─ 公开白名单 /sso /login /no-permission /vendor /_next /favicon /_not-found -> next()
       ├─ 业务路由缺 cookie -> 302 /sso?redirectUrl=<pathname>
       └─ /api/* 缺 cookie -> 200 { ok:false, success:false, code:900, msg:'未登录' }
  └─ 页面（'use client'）
       ├─ React Query useQuery -> src/lib/apis.js -> HttpPost/GWPost/AdminPost
       │      └─ axios 拦截器：注入 X-Tenant-Id（localStorage.currentTenantId，claim 兜底 tenant_id/merchant_id）
       │         900/401 -> 清 token + 跳 SSO（模块级 startedSsoJump 去重防跳转风暴）
       └─ SSO 兑换成功：localStorage.appToken + mirrorAppTokenToCookie（SameSite=Lax）+ clearSsoRedirectGuard
```

- `localStorage.appToken` 仍是前端鉴权源；cookie 仅为中间件边缘判断镜像。
- `AdminPost`：`{key, bizContent}` + HMAC-SHA256（Web Crypto）放 `Authorization`；凭据缺失返回 `isAdminCredentialError`。
- `ProtectedRoute` 保留客户端 `superUser`/`permissions` 细粒度校验。

## 4. 流式 SSR 与容错

- 根布局使用 `<Suspense fallback={<PageSkeleton/>}>`，流式输出外壳/骨架，路由内容分段到达。
- 页面数据均在客户端拉取；请求失败由 React Query error 状态与页面级降级提示承接。
- 无鉴权时 axios 拦截器带会话级去重跳转 SSO，避免多查询并发触发跳转风暴。
- 生产错误边界由 Next 默认 `error.jsx`/`not-found` 兜底（后续可按域补充）。

## 5. SSO 域名自适应

- `src/lib/ssoConfig.js`：
  - `getPortalOrigin()` 取 `window.location.origin`（SSR 回落 `NEXT_PUBLIC_APP_ORIGIN`/devhub）；
  - `getSsoCallbackUrl()` 优先 `NEXT_PUBLIC_SSO_URL`，默认本域 `/sso`；
  - `appendSsoCode(url, code)` 只对绝对 URL 补 `code`，相对路径原样返回。
- `/sso` 页：redirectUrl 为同域绝对地址保留；跨域绝对地址回落 `/`（防 token 跨域丢失）；相对路径保持。
- 后端协议：`graph.hottol.com` 按发起方回跳；前端以本域绝对回调实现 console/devhub 各自闭环。

## 6. i18n（Laker）

- `src/lib/i18n/translation-config.js` 与 `i18n.js` 沿用 e2c-cms token/senseId；
- `public/vendor/laker-translation.iife.js` 经 Next Script 注入；
- Provider 提供 `t(text, scope, fromLang)` / `useT()` / `setLocale(locale)`，语言存 `localStorage.lanCode`；Header 提供切换入口。

## 7. 错误处理与兼容约束

- 后端契约零破坏：API 路径 / 请求体 / 响应信封（`{code:200}` 成功、`406` 应用错误、`429` 限流、`900` 认证）/ 鉴权方式（AppToken、AdminPost HMAC、X-Tenant-Id）。
- 登录态 claim 双读：`tenant_id` 优先，`merchant_id` 兜底。
- 向后兼容：`v1/` 保留 Vite 基线；`NEXT_PUBLIC_*` 环境变量仅暴露浏览器必要项。
- 管理面 HMAC secret 不下发浏览器（可选后续迁移至 `app/api/*` Route Handler）。

## 8. 风险与缓解

| 风险 | 缓解 |
|------|------|
| HeroUI 3.2.9 + React 19 并发/SSR 兼容 | 已规避 ToastProvider SSR 崩溃，toast 改命令式调用；`I18nProvider` 保持最小包装 |
| `@` 别名解析失败导致 Providers 未挂载白屏 | `next.config.mjs` 显式 webpack alias + 构建后路由检查 |
| Vercel 部署 standalone ENOENT | 关闭 `output: 'standalone'`；OpenNext standalone 仅多平台可选 |
| 中间件只判断 cookie 存在性 | 真实 JWT 校验与权限仍由 apigate 与 ProtectedRoute 负责 |
| 旧页面全页跳转 | 迁移后仍可用，后续逐步替换 `next/link` |

## 9. 测试策略

- `pnpm test`（vitest + jsdom）：`ssoConfig`、`Home`、`request`、`SlideCaptcha` 存量断言全过。
- `pnpm build`（next build）：58 路由 + middleware 编译通过。
- 中间件场景：无 cookie 业务路由 302 -> `/sso?redirectUrl=...`；有 cookie 200；`/api/*` 无 cookie -> 200 `{code:900}`。
- 流式 SSR：`curl` 首屏 HTML 分段到达验证。
- 部署验证清单：`docs/superpowers/deployment.md` §6（Vercel / OpenNext / console.hottol.com）。
- Laker 切换语言后 `localStorage.lanCode` 更新与文案切换验证。

## 10. Spec Patch

delta spec `openspec/changes/migrate-to-nextjs-heroui/specs/migration/spec.md` 已含两个验收场景，无需新增：

- `登录验证中间件` -> `Scenario: API 未登录回落`（`/api/*` 无 cookie 返回 200 `{code:900}`）。
- `旧实现可回滚备份` -> `Scenario: 回滚运行`（从 `v1/` 恢复后 Vite 工程可运行）。
