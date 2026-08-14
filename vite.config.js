const { defineConfig } = require('vite')
const react = require('@vitejs/plugin-react-swc')

module.exports = defineConfig({
  plugins: [react()],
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
