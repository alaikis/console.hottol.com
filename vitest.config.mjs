// vitest.config.mjs — 新 src/ 目录的 vitest 配置（Next.js App Router 重构后）
// 测试文件统一在 src/__tests__/，断言指向新 src/lib/ + src/components/。
// 排除 v1/（Vite 遗留快照，其测试引用已删除的旧模块，不纳入回归）。
// 运行：npx vitest run（等价 npm test）
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

var __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  // Next.js 的 SWC 允许 .js 内写 JSX（如 src/lib/auth.js）；vitest 用 esbuild 对齐同一行为
  esbuild: {
    loader: 'jsx',
    include: /\.(js|jsx)$/,
    exclude: [/node_modules/],
  },
  test: {
    include: ['src/__tests__/**/*.test.{js,jsx}'],
    exclude: ['v1/**', 'node_modules/**', '.next/**'],
    environment: 'jsdom',
    setupFiles: [],
    // 路径别名对齐 jsconfig.json：@/* → ./src/*
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
    // 部分组件 import .jsx（HeroUI / React Query），vite 默认能解析
  },
});
