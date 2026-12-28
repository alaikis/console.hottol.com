# 迁移设计（Next.js 15 App Router + HeroUI + unslop + Laker i18n）

## 1. 技术选型

| 层 | 选型 | 说明 |
|----|------|------|
| 框架 | **Next.js 15.5.31 App Router** | 替代 Vite 5 SPA（`vite.config.mjs` 保留作回滚参考） |
| 编译器 | **Turbopack（oxc 系 Rust 编译器）** | 另保留 `oxc@1.0.1` 作独立 lint/transform；`vite` 不再作为构建器 |
| UI 运行时 | **React 19.2.8** | 与 Next 15 匹配 |
| 组件库 | **HeroUI 3.2.9（`@heroui/react`）** | 新壳层/页面目标 UI 库；旧 antd 页面过渡期共存 |
| 设计规范 | **unslop-design**（`~/.agents/skills/unslop-design`，已链接 `.kilocode/skills/unslop-design`） | 72 条去 AI 味修复 + token 体系（spacing/type/color/elevation） |
| 多语言 | **LakerTranslation IIFE（复用 e2c-cms token/senseId）** | 见 `src/i18n`（待实现） |
| API | 保留 `src/utils/request.js`（`HttpPost/GWPost/AdminPost`） | 管理面 HMAC 可选移到 `app/api/*` Route Handler |

> 注：`Next.js` 与 `Vite` 是互斥构建器，`oxc` 是编译器而非构建器；三者不能同时作为构建管线。
> 最终落地 = Next.js 15（Turbopack = oxc 系）+ oxc CLI 可选；未再使用 Vite 构建。

## 2. 备份与回滚

- `v1/` = 迁移前完整 Vite 实现（`src/` 源码 + `package.json` + `vite.config.mjs` 等）。
- git 主干基线：`d565bc0`（header 重设计）。
- 回滚：恢复 `v1/` + `git checkout d565bc0`。

## 3. 路由与目录约定（App Router）

```
app/
  layout.jsx                 # 根布局：html/body + HeroUIProvider + I18nProvider + 全局 CSS
  (public)/                  # 免鉴权
    sso/page.jsx             # /sso（SSO code 兑换）
    login/page.jsx           # /login 别名
    no-permission/page.jsx   # /no-permission (403)
    not-found.jsx            # 404
  (portal)/                  # 需登录（SSR 中间件/cookie 守卫 + Layout 壳）
    layout.jsx               # 壳（Header+侧栏）+ 登录校验
    page.jsx                 # / 首页
    user/.../page.jsx        # /user/*
    devops/.../page.jsx      # /devops/*
    calc/.../page.jsx        # /calc/*
    ...
    manage/.../page.jsx      # /manage/*（requiresSuperUser）
middleware.ts                # 边缘登录校验（cookie appToken）
next.config.mjs              # transpilePackages + dev rewrites 反代
jsconfig.json                # @/* → ./src/*
```

**迁移策略（渐进 + 全量路由）**：
1. `app/**/page.jsx` 先以 `'use client'` 包裹并 re-export 现 `src/pages/**` 页面（class 组件 + antd 暂可工作）；
2. 嵌套布局（EIamLayout / FinanceLayout / InpLayout / SesLayout / StorageLayout / SchedulerHomepage）改造为 Next 嵌套 `layout.jsx` + `children`；
3. 壳层 `src/layout/Layout.js` 去除 `RouterProvider`/`history`，改为渲染 `children`；
4. HeroUI 替换按域分批（壳层优先，业务页逐页）；
5. 全部迁完后移除 `react-router-dom` 与 antd 依赖（最终态）。

## 4. 流式 SSR

- 根 `app/layout.jsx` 服务端渲染外壳；页面级用 `<Suspense>` 边界分段 flush。
- 壳层 `Layout` 是 `'use client'`（依赖 localStorage/window），由 root layout 包裹；
- 数据获取仍在 `componentDidMount`（客户端），流式 SSR 先保证外壳 + 骨架屏流式到达。

## 5. 登录验证中间件

- `appToken` 仍存 `localStorage`；SSO 兑换成功时 **镜像写入 cookie**（`appToken`，SameSite=Lax）。
- `middleware.ts`：业务路由（`(portal)` 下实际 URL）读 cookie，缺失 → 302 `/sso?redirectUrl=...`；`/api/*` 缺 token → 200 `{code:900}`。
- `ProtectedRoute` 继续做客户端权限细校验（`superUser` / `permissions`）。

## 6. 多语言（Laker）

- 从 `E:\workspace\e2c-cms\admin\src\lib\{i18n.ts,translation-config.ts}` 复用 LakerTranslation IIFE；
- token/senseId 沿用 e2c-cms 值（`BOSS_TRANSLATION_TOKEN` / `BOSS_TRANSLATION_SENSE_ID`）；
- `I18nProvider` 提供 `t(text, scope, fromLang)` / `useT()` / `setLocale(locale)`，`localStorage.lanCode` 存语言。

## 7. 环境变量

- Vite `import.meta.env.VITE_*` → Next `process.env.NEXT_PUBLIC_*`（仅 `NEXT_PUBLIC_` 暴露浏览器）。
- `.env.development` / `.env.production` 已改写为 `NEXT_PUBLIC_API_URL / NEXT_PUBLIC_GW_API_URL / NEXT_PUBLIC_SSO_URL / NEXT_PUBLIC_SSO_GRAPH_URL / NEXT_PUBLIC_APP_ORIGIN`。

## 8. 风险与约束

- 旧页面大量 `window.location`/`<a href>` 全页跳转（非 SPA 导航）——迁移后仍可用，后续可替换为 `next/link`。
- antd 6 在 React 19 下运行需验证（Next 15 + RSC 边界：antd 组件需在 `'use client'` 内）。
- 63 页全量迁移是大工程：本变更按「先跑通骨架与流式 SSR，再逐域迁页」推进，tasks 逐项勾选。
