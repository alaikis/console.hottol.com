'use client';

// /grant + /applications 共享 layout：授权管理 + 开发者应用侧栏
// 客户端渲染（usePathname 高亮），避免跨 RSC 边界
import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

var GRANT_MENU = [
  { key: 'grant', label: '授权管理', children: [
    { key: 'grant-list', label: '授权集中管理', href: '/grant/list' },
    { key: 'grant-group', label: '授权分组', href: '/grant/group' },
  ] },
  { key: 'applications', label: '开发者应用', children: [
    { key: 'app-list', label: '应用管理', href: '/applications/list' },
    { key: 'app-clients', label: '客户端管理', href: '/applications/clients' },
    { key: 'app-authorizes', label: '开发者管理', href: '/applications/authorizes' },
  ] },
];

function GrantSidebar() {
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
        授权与应用
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {GRANT_MENU.map(function (group) {
          return (
            <li key={group.key} style={{ marginBottom: 8 }}>
              <div style={{ padding: '6px 12px', fontSize: 12, color: 'var(--text-tertiary, #737373)', fontWeight: 600 }}>
                {group.label}
              </div>
              {group.children.map(function (item) {
                var active = isActive(item.href);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    style={{
                      display: 'block',
                      padding: '6px 12px 6px 20px',
                      color: active ? 'var(--primary, #1a1a1a)' : 'var(--text-secondary, #525252)',
                      fontWeight: active ? 600 : 400,
                      background: active ? 'var(--bg-secondary, #fafafa)' : 'transparent',
                      borderLeft: active ? '3px solid var(--primary, #1a1a1a)' : '3px solid transparent',
                      textDecoration: 'none',
                      fontSize: 13,
                    }}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

export default function GrantLayout({ children }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex' }}>
      <GrantSidebar />
      <main style={{ flex: 1, minWidth: 0, padding: 'var(--space-lg, 24px)' }}>
        <Suspense fallback={<div style={{ padding: 24, background: 'var(--bg-tertiary, #f5f5f5)' }} />}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
