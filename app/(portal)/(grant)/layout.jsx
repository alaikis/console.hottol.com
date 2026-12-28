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
    <aside className="portal-sidebar">
      <h2 className="portal-sidebar-title">
        授权与应用
      </h2>
      <ul className="portal-nav-list">
        {GRANT_MENU.map(function (group) {
          return (
            <li key={group.key} className="portal-nav-group">
              <div className="portal-nav-label">
                {group.label}
              </div>
              {group.children.map(function (item) {
                var active = isActive(item.href);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={active ? 'portal-nav-link is-active' : 'portal-nav-link'}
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
    <div className="portal-body">
      <GrantSidebar />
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
