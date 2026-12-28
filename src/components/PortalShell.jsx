import { Suspense } from 'react';
import { PortalHeader } from '@/components/PortalHeader';
import { PortalSidebar } from '@/components/PortalSidebar';

// PortalShell — 全站 SaaS 布局壳（磨砂顶栏 + 全局侧边导航 + 流式内容区）
export function PortalShell({ children }) {
  return (
    <div className="portal-shell">
      <PortalHeader />
      <div className="portal-body">
        <PortalSidebar />
        <main className="portal-main">
          <div className="portal-content">
            <Suspense fallback={<div className="portal-loading" />}>{children}</Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}

export default PortalShell;
