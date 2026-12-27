'use client';

// (user) 内层组 layout：用户自服务（侧栏导航 + 内容区）
// 侧栏：/user/manage（IAM）/ /user/eiam（eiam）/ /user/finance（财务）
// 客户端渲染（usePathname 高亮当前项），避免跨 RSC 边界
import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

var USER_MENU = [
  { key: 'manage', label: '用户管理', href: '/user/manage' },
  { key: 'eiam', label: '授权管理', href: '/user/eiam/product' },
  { key: 'finance', label: '财务中心', href: '/user/finance/bills' },
  { key: 'workorder', label: '工单管理', href: '/case/workorder' },
  { key: 'corp', label: '企业信息', href: '/corp/info' },
];

function UserSidebar() {
  var pathname = usePathname();
  var isActive = function (href) {
    return pathname === href || pathname.indexOf(href + '/') === 0;
  };

  return (
    <aside
      style={{
        width: 'var(--sidebar-width, 220px)',
        background: 'var(--sidebar-bg, #fff)',
        borderRight: '1px solid var(--border, #d4d4d4)',
        minHeight: 'calc(100vh - var(--header-height, 56px))',
        padding: 'var(--space-lg, 24px) var(--space-sm, 8px)',
      }}
    >
      <h2 style={{ fontWeight: 'bold', margin: '0 12px 8px', fontSize: 14, color: 'var(--text-secondary, #525252)' }}>
        用户中心
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {USER_MENU.map(function (item) {
          var active = isActive(item.href);
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                style={{
                  display: 'block',
                  padding: '8px 12px',
                  color: active ? 'var(--primary, #1a1a1a)' : 'var(--text-secondary, #525252)',
                  fontWeight: active ? 600 : 400,
                  background: active ? 'var(--bg-secondary, #fafafa)' : 'transparent',
                  borderLeft: active ? '3px solid var(--primary, #1a1a1a)' : '3px solid transparent',
                  textDecoration: 'none',
                  fontSize: 14,
                }}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export default function UserLayout({ children }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex' }}>
      <UserSidebar />
      <main style={{ flex: 1, minWidth: 0, padding: 'var(--space-lg, 24px)' }}>
        <Suspense fallback={<div style={{ padding: 24, background: 'var(--bg-tertiary, #f5f5f5)' }} />}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
