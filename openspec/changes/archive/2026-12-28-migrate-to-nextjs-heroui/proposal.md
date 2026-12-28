## Why

现有 `IAM 门户` 是 Vite 5 + esbuild + Rollup 的纯 SPA（react-router 7 + antd 6），首屏白屏依赖客户端渲染，路由、登录校验都跑在浏览器里；同时业务页存在大量 antd 页面，设计语言不统一。需要借迁移契机：

1. 换到 **Next.js 15 App Router（Turbopack / oxc 系 Rust 编译器）+ React 19**，获得原生 Streaming SSR、路由约定与服务端能力；
2. UI 层逐步切到 **HeroUI**，并引入 **unslop-design** 设计规范（去 AI 味、克制、商务极简）统一视觉；
3. 接入 **LakerTranslation（与 e2c-cms 相同 token/senseId）的多语言能力**；
4. 保留旧实现可回滚（备份至 `v1/`），保留 `.kilo/.kilocode/AGENTS.md/openspec` 全部规范。

## What Changes

- **备份**：原 Vite SPA 源码整体备份到 `v1/`（`src/`、`package.json`、`vite.config.mjs` 等）。
- **功能精简**：删除「翻译服务」与「工作流」两个功能分组（页面 + 路由 + 菜单定义）。
- **技术栈迁移**：Next.js 15 App Router、React 19、oxc（Turbopack 系编译器，另保留 oxc CLI）、HeroUI；依赖已安装。
- **流式 SSR**：app/layout + app/ 路由页 + Suspense 边界（streaming SSR）。
- **登录验证中间件**：SSO 兑换后镜像 appToken 到 cookie，Next 中间件/布局守卫业务路由。
- **后端 API 封装**：保留 `HttpPost / GWPost / AdminPost` 语义；可选 `app/api/*` 服务端封装。
- **设计规范**：unslop-design 技能接入 + 基于现有墨黑商务 token 体系落地设计 token。
- **多语言**：复用 e2c-cms 的 LakerTranslation IIFE（`t() / useT() / setLocale()`，同 token/senseId）。
- **全量页面迁移**：`src/pages` 共 63 个业务页迁入 `app/` 路由。

## Capabilities

### New Capabilities
- `migration`: 旧 Vite SPA → Next.js App Router + HeroUI + unslop + Laker i18n 的全量迁移能力

### Modified Capabilities
- （无）存量 `login-verification` 能力保持不变

## Impact

- 前端：`src/`（保留为共享代码/页面实现）、新增 `app/` 路由树、`next.config.mjs`、`middleware.ts`、`jsconfig.json`、`.env.*`
- 删除：`src/pages/Services/Translate/*`、`src/pages/Services/Workflow/*`、旧 `tsconfig*.json`
- 依赖：`next@15.5.31`、`react@19.2.8`、`react-dom@19.2.8`、`@heroui/react@3.2.9`、`oxc@1.0.1`
- 构建：`package.json` scripts 由 vite 切到 next（vitest 测试保留）
- 回滚：`v1/` 备份 + git 历史
