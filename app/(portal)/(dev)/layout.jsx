import { Suspense } from 'react';

// (dev) 内层组 layout：开发/云服务系统侧栏（Linear 式科技简约风）
export default function DevLayout({ children }) {
  return (
    <div className="portal-body">
      <aside className="portal-sidebar" />
      <main className="portal-main">
        <div className="portal-content">
          <Suspense fallback={<div className="portal-loading" />}>
            {children}
          </Suspense>
        </div>
      </main>
    </div>
  );
}
