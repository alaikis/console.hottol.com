import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { transform } from 'esbuild'
import viteCompression from 'vite-plugin-compression'
import { visualizer } from 'rollup-plugin-visualizer'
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
    viteCompression({
      verbose: false,
      disable: false,
      threshold: 10240,
      algorithm: 'gzip',
      ext: '.gz',
    }),
    // Note: brotli compression can be enabled if server supports it
    // viteCompression({
    //   verbose: false,
    //   disable: false,
    //   threshold: 10240,
    //   algorithm: 'brotliCompress',
    //   ext: '.br',
    // }),
    visualizer({
      open: false,
      gzipSize: true,
      brotliSize: true,
      filename: 'build/stats.html',
      // Reduce memory usage by not keeping full bundle in memory
      keepFile: false,
    }),
  ],
  base: '/',
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'react',
  },
  optimizeDeps: {
    esbuildOptions: {
      jsx: 'automatic',
      jsxImportSource: 'react',
    }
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
      '/iam': {
        target: 'http://127.0.0.1:6688',
        changeOrigin: true,
      },
      '/api': {
        target: 'https://api.hottol.com',
        changeOrigin: true,
      },
    }
  },
  build: {
    outDir: 'build',
    sourcemap: false,
    target: 'es2020',
    chunkSizeWarningLimit: 1000,
    // Memory optimization
    rollupOptions: {
      // Limit parallel processing to prevent OOM
      cache: false,
      output: {
        manualChunks: {
          // Core React runtime
          'react-runtime': ['react', 'react-dom'],
          // Ant Design - split for better caching and selective loading
          'antd': ['antd'],
          // Font Awesome
          'fa-icons': ['@fortawesome/react-fontawesome', '@fortawesome/free-solid-svg-icons'],
          // React Router
          'react-router': ['react-router-dom'],
          // HTTP client
          'axios': ['axios'],
          'dayjs': ['dayjs'],
          // ECharts (workflow only) - will be lazy-loaded with Workflow component
          'echarts': ['echarts'],
          // Pro Layout (heavy)
          'pro-layout': ['@ant-design/pro-layout'],
        },
        assetFileNames: 'assets/[name]-[hash].[ext]',
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
      }
    }
  },
})
