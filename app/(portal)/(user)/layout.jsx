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
    <aside className="portal-sidebar">
      <h2 className="portal-sidebar-title">
        用户中心
      </h2>
      <ul className="portal-nav-list">
        {USER_MENU.map(function (item) {
          var active = isActive(item.href);
          return (
            <li key={item.key}>
              <Link
                href={item.href}
                className={active ? 'portal-nav-link is-active' : 'portal-nav-link'}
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
    <div className="portal-body">
      <UserSidebar />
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
