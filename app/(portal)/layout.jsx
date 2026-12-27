import { Suspense } from 'react';
import { PortalHeader } from '@/components/PortalHeader';

// (portal) 外层组 layout：共享 Header 壳（线性布局 + 墨黑 token）+ 流式 Suspense
// 内层 (dev)/(user) 组通过 children 渲染各自侧栏；本层只负责公共壳
export default function PortalLayout({ children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <PortalHeader />
      <div style={{ flex: 1, display: 'flex' }}>
        <Suspense
          fallback={
            <div style={{ padding: 24, background: 'var(--bg-tertiary, #f5f5f5)' }} />
          }
        >
          {children}
        </Suspense>
      </div>
    </div>
  );
}
