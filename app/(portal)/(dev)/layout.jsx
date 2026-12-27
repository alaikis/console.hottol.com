import { Suspense } from 'react';

// (dev) 内层组 layout：开发/云服务系统侧栏（技术控制台风）
// 侧栏内容（ServiceMenus）Task 6 落地；当前保证组结构 + 流式分段
export default function DevLayout({ children }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex' }}>
      <aside
        style={{
          width: 'var(--sidebar-width, 220px)',
          background: 'var(--sidebar-bg, #fff)',
          borderRight: '1px solid var(--border, #e8e8e8)',
          minHeight: 'calc(100vh - 60px)',
        }}
      >
        {/* 开发系统侧栏（占位，Task 6 接 ServiceMenus） */}
      </aside>
      <main style={{ flex: 1, minWidth: 0 }}>
        <Suspense
          fallback={
            <div style={{ padding: 24, background: 'var(--bg-tertiary, #f5f5f5)' }} />
          }
        >
          {children}
        </Suspense>
      </main>
    </div>
  );
}
