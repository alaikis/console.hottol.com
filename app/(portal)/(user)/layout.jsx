import { Suspense } from 'react';

// (user) 内层组 layout：用户自服务（商务简洁，顶部导航 + 内容区）
export default function UserLayout({ children }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <main style={{ flex: 1, minWidth: 0, padding: 16 }}>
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
