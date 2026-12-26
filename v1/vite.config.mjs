import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { transform } from 'esbuild'
import viteCompression from 'vite-plugin-compression'
import { resolve } from 'path'

const JSX_RE = /<[A-Za-z]/

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'jsx-transform',
      enforce: 'pre',
      async transform(code, id) {
        if (!id.endsWith('.js')) return null
        if (!JSX_RE.test(code)) return null
        const result = await transform(code, {
          loader: 'jsx',
          jsx: 'automatic',
          jsxImportSource: 'react',
        })
        return { code: result.code }
      },
    },
    // Only generate gzip, skip brotli to save memory
    viteCompression({
      verbose: false,
      disable: false,
      threshold: 10240,
      algorithm: 'gzip',
      ext: '.gz',
      // Process files in batches to reduce memory
      algorithmOptions: { level: 6 },
      // Don't keep source files in memory after compression
      deleteOriginFile: false,
    }),
  ],
  base: '/',
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'react',
    // Minify options to reduce memory
    minifySyntax: true,
    minifyWhitespace: true,
    // Keep error/warn logs for production diagnostics; drop noisy dev logs
    pure: ['console.log', 'console.debug', 'console.info', 'console.warn'],
    drop: ['debugger'],
  },
  optimizeDeps: {
    include: [
      '@univerjs/core',
      '@univerjs/ui',
      '@univerjs/engine-render',
      '@univerjs/sheets',
      '@univerjs/sheets-ui',
      '@univerjs/presets',
      '@univerjs/preset-sheets-core',
    ],
    esbuildOptions: {
      jsx: 'automatic',
      jsxImportSource: 'react',
      loader: {
        '.js': 'jsx',
        '.jsx': 'jsx',
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
      '@pages': resolve(__dirname, 'src/pages'),
      '@components': resolve(__dirname, 'src/components'),
      '@utils': resolve(__dirname, 'src/utils'),
    },
  },
  server: {
    port: 3000,
    host: true,
    proxy: {
      // 本地开发：所有 API 路径直接代理到后端 6688
      '/tenant': { target: 'http://127.0.0.1:6688', changeOrigin: true },
      '/system': { target: 'http://127.0.0.1:6688', changeOrigin: true },
      '/quota': { target: 'http://127.0.0.1:6688', changeOrigin: true },
      '/billing': { target: 'http://127.0.0.1:6688', changeOrigin: true },
      '/op': { target: 'http://127.0.0.1:6688', changeOrigin: true },
      '/api': { target: 'https://api.hottol.com', changeOrigin: true },
    }
  },
  test: {
    // T7.4 验收测试：测试文件统一置于 src/__tests__/，默认非 watch（npm test 一次性执行退出）。
    // 排除 src/App.test.js 等历史 CRA 脚手架残留（随 vite 迁移后已与 createBrowserRouter 冲突，
    // 渲染整应用需真实后端），避免其破坏整包验收运行。
    include: ['src/__tests__/**/*.test.{js,jsx}'],
    environment: 'jsdom',
    watch: false,
  },
  build: {
    outDir: 'build',
    sourcemap: false,
    target: 'es2020',
    chunkSizeWarningLimit: 1000,
    // Aggressive memory optimization
    rollupOptions: {
      cache: false,
      output: {
        manualChunks: {
          // Core React runtime
          'react-runtime': ['react', 'react-dom'],
          // Ant Design - only tree-shake what's used
          'antd': ['antd'],
          // Font Awesome
          'fa-icons': ['@fortawesome/react-fontawesome', '@fortawesome/free-solid-svg-icons'],
          // React Router
          'react-router': ['react-router-dom'],
          // HTTP client
          'axios': ['axios'],
          'dayjs': ['dayjs'],
          // ECharts (workflow only) - lazy loaded
          'echarts': ['echarts'],
          // Pro Layout
          'pro-layout': ['@ant-design/pro-layout'],
        },
        assetFileNames: 'assets/[name]-[hash].[ext]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      }
    },
    // Disable module preloading to reduce memory
    modulePreload: {
      polyfill: false
    },
    // Single thread build to prevent OOM
    workers: 1,
  },
})
