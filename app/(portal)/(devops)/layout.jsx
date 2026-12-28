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
    <aside className="portal-sidebar">
      <h2 className="portal-sidebar-title">
        云服务
      </h2>
      <ul className="portal-nav-list">
        {DEVOPS_MENU.map(function (group) {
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

export default function DevopsLayout({ children }) {
  return (
    <div className="portal-body">
      <DevopsSidebar />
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
