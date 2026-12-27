'use client';

// (dev) 组首页占位（/ 路径）— 业务页重写（Task 4.2+）填充
// 当前保证路由组结构可编译，不阻塞 next build
export default function DevHome() {
  return (
    <div style={{ padding: 24 }}>
      <h1>开发/云服务系统</h1>
      <p style={{ color: 'var(--text-secondary, #525252)' }}>
        首页占位 — 业务页（Task 4）重写后填充
      </p>
    </div>
  );
}
