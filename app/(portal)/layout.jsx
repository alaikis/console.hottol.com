import { Suspense } from 'react';
import { PortalHeader } from '@/components/PortalHeader';

// (portal) 外层组 layout：Linear 式科技简约风共享 Header 壳 + 流式 Suspense
// 内层 (dev)/(user) 组通过 children 渲染各自侧栏；本层只负责公共壳
export default function PortalLayout({ children }) {
  return (
    <div className="portal-shell">
      <PortalHeader />
      <div className="portal-body">
        <Suspense fallback={<div className="portal-loading" style={{ flex: 1, margin: 24 }} />}>
          {children}
        </Suspense>
      </div>
    </div>
  );
}
