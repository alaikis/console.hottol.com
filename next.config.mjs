/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    // 旧 antd 页面 + HeroUI + framer-motion 走 transpile，避免 CJS/ESM 互操作问题
    transpilePackages: ['antd', '@ant-design/icons', '@ant-design/pro-layout', '@heroui/react', 'framer-motion'],
    // 开发期后端反代（对齐原 vite.config.mjs server.proxy）：
    // 前端 dev 时 apiUrl="" 走同源相对路径，由 Next 转发到本地 apigate(6688)
    async rewrites() {
        return [
            { source: '/tenant/:path*', destination: 'http://127.0.0.1:6688/tenant/:path*' },
            { source: '/system/:path*', destination: 'http://127.0.0.1:6688/system/:path*' },
            { source: '/quota/:path*', destination: 'http://127.0.0.1:6688/quota/:path*' },
            { source: '/billing/:path*', destination: 'http://127.0.0.1:6688/billing/:path*' },
            { source: '/op/:path*', destination: 'http://127.0.0.1:6688/op/:path*' },
            { source: '/api/:path*', destination: 'https://api.hottol.com/:path*' },
        ];
    },
};

export default nextConfig;
