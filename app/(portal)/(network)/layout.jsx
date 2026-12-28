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
    <aside className="portal-sidebar">
      <h2 className="portal-sidebar-title">
        网络与消息
      </h2>
      <ul className="portal-nav-list">
        {NET_MENU.map(function (group) {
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

export default function NetworkLayout({ children }) {
  return (
    <div className="portal-body">
      <NetworkSidebar />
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
