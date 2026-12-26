#!/usr/bin/env node
// Vite 流式 SSR 示例入口（Node 原生 http + React 19 renderToPipeableStream）
// 用法：先启动 vite dev server（npm run dev），再执行  node ssr/main.js
// 它把 http://localhost:3000 的 HTML 外壳通过 Vite 中间件获取（dev 时 transform 走 Vite），
// 然后对 SPA 根组件做流式 SSR 并逐块 flush。
//
// 说明：本项目主体是 SPA（react-router 7 createBrowserRouter）。流式 SSR 的价值点在于
//  1) 首屏 HTML 外壳由服务端生成（SEO / 首字节快）；
//  2) React 19 renderToPipeableStream + Suspense 边界逐段 flush（不等整页数据）；
//  3) 客户端 hydration 接管交互。
import { createServer as viteCreateServer } from 'vite';
import { createReadStream } from 'node:fs';
import http from 'node:http';
import React from 'react';
import { renderToPipeableStream } from 'react-dom/server';

const PORT = process.env.PORT || 3001;

// 用 Vite dev server 作为中间件，让 SSR 也能解析 alias / JSX transform（oxc）
const vite = await viteCreateServer({
    server: { middlewareMode: true },
    appType: 'custom',
    // oxc 转译在 vite.config.mjs 里通过插件声明（见 vite.config.mjs）
});
console.log('[ssr] Vite middleware server ready');

const server = http.createServer((req, res) => {
    // 静态资源 / 客户端 JS 交给 Vite 中间件
    vite.middlewares(req, res, () => {
        // 未命中（HTML 页面请求）→ 流式 SSR
        if (!req.url.startsWith('/') || req.url.startsWith('/@')) {
            res.end('Not found');
            return;
        }
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        // 这里 import SPA 根组件（SSR 侧）。实际应换成可 SSR 的 AppShell/RootLayout。
        const { default: Root } = vite.ssrLoadModule('/src/ssr/entry.jsx');
        const shell = React.createElement(Root, { req });
        const { pipe } = renderToPipeableStream(shell, {
            onShellReady() {
                pipe(res);
            },
            onShellError(err) {
                console.error('[ssr] shell error', err);
                res.statusCode = 500;
                res.end('SSR shell error');
            },
            onError(err) {
                console.error('[ssr] stream error', err);
            },
        });
    });
});

server.listen(PORT, () => {
    console.log(`[ssr] streaming SSR at http://localhost:${PORT}`);
});
