'use client';

// /network/inp + /comm/msg-push 共享 layout：网络穿透 + 消息推送侧栏
// 客户端渲染（usePathname 高亮），避免跨 RSC 边界
import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

var NET_MENU = [
  { key: 'inp', label: '网络穿透 INP', children: [
    { key: 'inp-domain', label: '穿透域名', href: '/network/inp/domain' },
    { key: 'inp-port', label: '端口转发', href: '/network/inp/port' },
    { key: 'inp-client', label: '网络终端', href: '/network/inp/client' },
  ] },
  { key: 'push', label: '消息推送', children: [
    { key: 'push-channel', label: '推送通道', href: '/comm/msg-push/channel' },
    { key: 'push-consumer', label: '授权受众', href: '/comm/msg-push/consumer' },
    { key: 'push-record', label: '推送记录', href: '/comm/msg-push/record' },
  ] },
];

function NetworkSidebar() {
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
        网络与消息
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {NET_MENU.map(function (group) {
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

export default function NetworkLayout({ children }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex' }}>
      <NetworkSidebar />
      <main style={{ flex: 1, minWidth: 0, padding: 'var(--space-lg, 24px)' }}>
        <Suspense fallback={<div style={{ padding: 24, background: 'var(--bg-tertiary, #f5f5f5)' }} />}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
