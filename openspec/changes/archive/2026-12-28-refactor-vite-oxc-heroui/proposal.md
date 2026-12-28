# Proposal: refactor-vite-oxc-heroui

## 问题背景

`migrate-to-nextjs-heroui` change 把根目录从 Vite SPA 迁到 Next.js 15 App Router，但实际做的是"新瓶装旧酒"——57 页老 react-router 类组件（antd + `var` + `componentDidMount` 拉数据 + `window.location`）被 `'use client'` re-export 进 Next `page.jsx` 壳跑通，业务逻辑一行没改，且构建器切成了 Next.js（Turbopack）。

用户重新对齐真实意图：

1. **`v1/` 目录**保留为旧 Vite 工程备份（远程 `v1` 分支 = `d565bc0` 干净 Vite 快照，已推送）
2. **根目录**用 **Vite + Oxc + React 19 + HeroUI** 把 57 页业务逻辑**完全重写**为函数组件 + hooks，按域分批
3. 部署到 **Vercel**，目标域名 **`console.hottol.com`**
4. antd 过渡期保留（业务页 888 处 `UI.Form`、283 处 `UI.message` 等不会一次性全改完），HeroUI 先上壳层 + 高频组件，逐域推进

## 目标

- 根目录工程回到 **Vite + Oxc** 构建器（删 Next.js 残留），`pnpm dev/build` 走 Vite
- 57 页业务逻辑**全量重写**为 React 函数组件 + hooks + HeroUI 组件，移除 react-router 类组件 / `var` / `componentDidMount` 旧写法
- 壳层（Header / 侧栏 / 用户块）+ 高频组件（Button/Input/Select/Modal/Tag/Table/Form）改用 HeroUI 原生 API
- unslop 设计 token 落地到全局 CSS（墨黑商务体系，对齐 `src/styles/design-tokens.css`）
- 部署到 Vercel，`console.hottol.com` 自定义域 + 自动 HTTPS
- `v1/` 保留可回滚备份

## 范围

**包含：**
- 根目录清理：删 `next.config.mjs`/`jsconfig.json`/`ssr/`/`src/ssr/` + `package.json` 的 next 依赖 + `.env` 改回 `VITE_*`（已在本会话完成）
- Vite + Oxc 构建器配置（`vite.config.mjs` 配 `@vitejs/plugin-react` + Oxc transform/lint，`oxc` 作 lint/transform CLI）
- 57 页业务逻辑重写（函数组件 + hooks + HeroUI），按域分批：
  - 公开页（/sso、/login、/no-permission、404）
  - `/user/*`（IAM + finance + eiam）
  - `/devops/*`（sms 6 + ses 3 + storage 2）
  - `/calc/*` + `/report/*` + `/files/generate/task`
  - `/network/inp/*` + `/comm/msg-push/*`
  - `/grant/*` + `/applications/*`
  - `/manage/*`（13 页）
  - `/case/workorder` + `/corp/info`
- 壳层 HeroUI（Header/侧栏/用户块）+ 高频组件映射
- unslop 设计 token 落地
- Vercel 部署配置（`vercel.json` 自定义构建 + SPA fallback + `console.hottol.com` 域）
- Laker i18n（token/senseId 同源 e2c-cms）保留

**非目标：**
- 不动 `apigate` 后端（前端路径对应后端 API，但后端代码不在本 change）
- 不动 `com.alaikis.task` Celery 客户端
- 不全量移除 antd（业务页 888 处 `UI.Form` 等按域分批替换，antd 过渡期保留）
- 不做服务端 SSR / 边缘鉴权（纯 SPA，登录鉴权靠 axios 拦截器 + 路由守卫，未登录跳 `/sso`）

## 成功标准

- `pnpm dev` / `pnpm build`（Vite + Oxc）跑通，57 页路由可达
- 57 页业务逻辑已重写为函数组件 + hooks + HeroUI（无 react-router 类组件 / `var` / `componentDidMount` 旧写法）
- 壳层 + 高频组件已 HeroUI 化，unslop token 落地
- Vercel 部署配置就绪，`console.hottol.com` 可加域
- `v1/` 可回滚备份完整
