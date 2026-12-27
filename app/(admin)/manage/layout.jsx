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
        平台管理
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {MANAGE_MENU.map(function (group) {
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

export default function ManageLayout({ children }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex' }}>
      <ManageSidebar />
      <main style={{ flex: 1, minWidth: 0, padding: 'var(--space-lg, 24px)' }}>
        <Suspense fallback={<div style={{ padding: 24, background: 'var(--bg-tertiary, #f5f5f5)' }} />}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
