import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { transform } from 'esbuild'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'jsx-transform',
      async transform(code, id) {
        if (id.endsWith('.js') && code.includes('<')) {
          const result = await transform(code, {
            loader: 'jsx',
            jsx: 'automatic',
            jsxImportSource: 'react',
          })
          return { code: result.code, map: result.map }
        }
      },
    },
  ],
  base: './',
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
  },
})
