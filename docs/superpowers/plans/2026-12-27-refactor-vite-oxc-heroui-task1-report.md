# Task 1 工程基线 — 完成报告

change: refactor-vite-oxc-heroui · task: 1（工程基线 Vite + Oxc + 依赖）
状态: DONE · commit: （见下方）

## 改动文件

| 文件 | 改动 |
|---|---|
| `package.json` | 移除 `antd`/`@ant-design/icons`/`@ant-design/pro-layout`；新增 `@tanstack/react-query` `^5`；scripts 加 `"lint": "oxc check ."`；devDependencies 保留 `vite 5.4.21` |
| `vite.config.mjs` | `@vitejs/plugin-react` + 别名 `@`→`./src`；`server.proxy /api`→`http://127.0.0.1:6688`；`manualChunks` 移除 antd/pro-layout，新增 heroui/react-query 分块 |
| `pnpm-lock.yaml` | `pnpm install` 同步（移除 next 依赖记录、antd 三件套；新增 @tanstack/react-query） |
| `openspec/.../tasks.md` | 勾选 0.5 / 1.2 / 1.3 / 1.4 |

## 验证

- `pnpm install`：Done in ~4s，无冲突
- `pnpm dev`：`vite` 5.4.21 启动成功，`Local: http://localhost:3000/`，无编译错误（启动后 8s 内停止）
- Oxc 仅作 lint CLI：`oxc check .` 不进构建管线（构建仍为 Vite）

## 遗留风险 / 注意

- `vite.config.mjs` 仍保留 `test`（vitest）与 `esbuild` jsx-transform 插件，为存量配置，Task 2+ 按需调整
- 根目录 `index.html` 引用 `/src/index.jsx`，但 `src/` 已被 Task 1 之外的"清空 src"步骤删除（Task 2 重建 `src/main.jsx` + `index.html` 入口需对齐）
- antd 移除后 `src/` 下旧页面仍 import antd（已在"清空 src"中删除），Task 2 起全部重写为 HeroUI，无残留

## 下一步（Task 2）

src 地基：`main.jsx` + `providers.jsx` + `lib/request.js` + `lib/apis.js` + `lib/auth.js` + `routes.jsx` + `PortalLayout.jsx` + `globals.css`
