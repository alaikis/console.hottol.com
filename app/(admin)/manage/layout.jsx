'use client';

// /manage 域 layout：平台管理侧栏（superUser 门禁）
// 侧栏分组：组织与成员/租户/套餐与用量/费用中心/开放平台/系统设置
// 客户端渲染（usePathname 高亮），避免跨 RSC 边界
import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

var MANAGE_MENU = [
  { key: 'org', label: '组织与成员', children: [
    { key: 'org-dept', label: '部门管理', href: '/manage/org/dept' },
    { key: 'org-member', label: '成员管理', href: '/manage/org/member' },
  ] },
  { key: 'tenant', label: '租户', children: [
    { key: 'tenant-list', label: '租户管理', href: '/manage/tenant' },
  ] },
  { key: 'package', label: '套餐与用量', children: [
    { key: 'package-list', label: '套餐管理', href: '/manage/package' },
    { key: 'quota-list', label: '配额管理', href: '/manage/quota' },
    { key: 'usage-list', label: '用量查询', href: '/manage/usage' },
  ] },
  { key: 'billing', label: '费用中心', children: [
    { key: 'alert-list', label: '告警规则', href: '/manage/alert' },
    { key: 'billing-list', label: '计费管理', href: '/manage/billing' },
    { key: 'statement-list', label: '账单管理', href: '/manage/statement' },
  ] },
  { key: 'platform', label: '开放平台', children: [
    { key: 'developer-list', label: '开发者应用', href: '/manage/developer' },
    { key: 'rbac-list', label: 'RBAC 权限', href: '/manage/rbac' },
  ] },
  { key: 'system', label: '系统设置', children: [
    { key: 'system-config', label: '系统配置', href: '/manage/system/config' },
    { key: 'system-audit', label: '审计日志', href: '/manage/system/audit' },
  ] },
];

function ManageSidebar() {
  var pathname = usePathname();
  var isActive = function (href) {
    return pathname === href || pathname.indexOf(href + '/') === 0;
  };

  return (
    <aside className="portal-sidebar">
      <h2 className="portal-sidebar-title">
        平台管理
      </h2>
      <ul className="portal-nav-list">
        {MANAGE_MENU.map(function (group) {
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

export default function ManageLayout({ children }) {
  return (
    <div className="portal-body">
      <ManageSidebar />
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
