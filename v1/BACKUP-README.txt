v1 = web.hottol.com 迁移前完整 Vite SPA 源码备份（干净基线 d565bc0）
- 内容：src/（全部页面/组件/工具）、public/、vite.config.mjs、index.html、package.json（Vite 5.4.21 版）、.env.example、README.md
- 原工程：React 19 + Vite 5 + esbuild/Rollup（纯 SPA，无 Next/oxc）
- 回滚方式：将本目录恢复到仓库根（src/、public/、vite.config.mjs、index.html、package.json），pnpm install 后 pnpm dev
- 生成方式：git archive d565bc0 src public vite.config.mjs index.html package.json .env.example README.md
- 备份时间：2026-12-26
