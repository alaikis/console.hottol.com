// 把 vite.config.mjs 里的 esbuild JSX 转译换成 oxc（@oxc-transform/esm）。
// oxc 是 Rust 系高性能编译器，转译速度远超 esbuild；保留 Vite 构建器不变。
// 仅替换 jsx-transform 插件与 esbuild.jsx 相关配置，其余（proxy/build/test）保持原样。
const fs = require('fs');
const p = 'vite.config.mjs';
let c = fs.readFileSync(p, 'utf8');

// 1. 顶部 import：esbuild transform → @oxc-transform/esm transform
c = c.replace(
  "import { transform } from 'esbuild'",
  "import { transform } from '@oxc-transform/esm'"
);

// 2. jsx-transform 插件体：esbuild 选项 → oxc 选项
c = c.replace(
  `const result = await transform(code, {
          loader: 'jsx',
          jsx: 'automatic',
          jsxImportSource: 'react',
        })`,
  `// oxc 转译：JSX 自动运行时 + react
        const result = await transform(code, {
          jsx: { runtime: 'automatic', importSource: 'react' },
        })`
);

// 3. esbuild.jsx 自动运行时 → 由 oxc 接管，保留 esbuild 仅做压缩（minify）
c = c.replace(
  `esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'react',
    // Minify options to reduce memory
    minifySyntax: true,
    minifyWhitespace: true,`,
  `esbuild: {
    // JSX 转译已交给 oxc（@oxc-transform/esm）；esbuild 仅负责压缩
    minifySyntax: true,
    minifyWhitespace: true,`
);

// 4. optimizeDeps.esbuildOptions.jsx → 移除（oxc 在 transform 阶段处理）
c = c.replace(
  `esbuildOptions: {
      jsx: 'automatic',
      jsxImportSource: 'react',
      loader: {
        '.js': 'jsx',
        '.jsx': 'jsx',
      },
    },`,
  `esbuildOptions: {
      // JSX 转译由 oxc 插件处理；此处仅声明 loader 让 optimizeDeps 正确预构建
      loader: { '.js': 'jsx', '.jsx': 'jsx' },
    },`
);

fs.writeFileSync(p, c, 'utf8');
console.log('vite.config.mjs 已切到 oxc 转译');
console.log('残留 esbuild transform 引用:', c.includes("from 'esbuild'"));
