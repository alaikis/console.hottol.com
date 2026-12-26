// Vite SSR 可流式渲染的根组件（SSR 侧）。
// 实际接入时替换为项目的 AppShell / RootLayout（带 Suspense 边界的流式 SSR）。
import React from 'react';

export default function SSREntry({ req }) {
    const path = req && req.url ? req.url.split('?')[0] : '/';
    return React.createElement('div', { id: 'ssr-root' },
        React.createElement('h1', null, 'HOTTOL 河图洛书 · 流式 SSR'),
        React.createElement('p', null, '当前路径：' + path)
    );
}
