'use client';

// /devops 域 layout：运维云服务侧栏（短信/邮件/存储）
// 侧栏：/devops/sms（短信 6 项）/ /devops/ses（邮件 3 项）/ /devops/storage（存储 2 项）
// 客户端渲染（usePathname 高亮），避免跨 RSC 边界
import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

var DEVOPS_MENU = [
  { key: 'sms', label: '短信服务', children: [
    { key: 'sms-home', label: '服务概览', href: '/devops/sms/home' },
    { key: 'sms-sign', label: '签名管理', href: '/devops/sms/sign' },
    { key: 'sms-template', label: '模板管理', href: '/devops/sms/template' },
    { key: 'sms-app', label: '应用管理', href: '/devops/sms/application' },
    { key: 'sms-send', label: '推送测试', href: '/devops/sms/send' },
    { key: 'sms-record', label: '发送记录', href: '/devops/sms/record' },
  ] },
  { key: 'ses', label: '邮件服务', children: [
    { key: 'ses-domain', label: '邮件域名', href: '/devops/ses/domain' },
    { key: 'ses-account', label: '邮件帐户', href: '/devops/ses/account' },
    { key: 'ses-records', label: '邮件记录', href: '/devops/ses/records' },
  ] },
  { key: 'storage', label: '对象存储', children: [
    { key: 'storage-endpoint', label: '存储节点', href: '/devops/storage/endpoint' },
    { key: 'storage-buckets', label: '存储桶', href: '/devops/storage/buckets' },
  ] },
];

function DevopsSidebar() {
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
        云服务
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {DEVOPS_MENU.map(function (group) {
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

export default function DevopsLayout({ children }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex' }}>
      <DevopsSidebar />
      <main style={{ flex: 1, minWidth: 0, padding: 'var(--space-lg, 24px)' }}>
        <Suspense fallback={<div style={{ padding: 24, background: 'var(--bg-tertiary, #f5f5f5)' }} />}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
