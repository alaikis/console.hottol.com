import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { transform } from 'esbuild'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'jsx-transform',
      enforce: 'pre',
      async transform(code, id) {
        // Only transform .js files that contain JSX
        if (id.endsWith('.js') && code.includes('<')) {
          const result = await transform(code, {
            loader: 'jsx',
            jsx: 'automatic',
            jsxImportSource: 'react',
          })
          return { code: result.code }
        }
        return null
      },
    },
  ],
  base: './',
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
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          antd: ['antd'],
        }
      }
    }
  },
})
