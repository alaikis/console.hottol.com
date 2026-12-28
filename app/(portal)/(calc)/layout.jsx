'use client';

// /calc + /report + /files 域共享 layout：计算调度 / 报表 / 文档生成侧栏
// 客户端渲染（usePathname 高亮），避免跨 RSC 边界
import { Suspense } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

var CALC_MENU = [
  { key: 'scheduler', label: '计划任务调度', children: [
    { key: 'scheduler-home', label: '计划任务', href: '/calc/scheduler/home' },
    { key: 'scheduler-registry', label: '执行客户端', href: '/calc/scheduler/registry' },
    { key: 'scheduler-execute-group', label: '执行组', href: '/calc/scheduler/execute_group' },
  ] },
  { key: 'backup', label: '数据备份', children: [
    { key: 'backup-database', label: '数据库备份', href: '/calc/backup/database' },
  ] },
  { key: 'report', label: '报表中心', children: [
    { key: 'report-template', label: '模板设计', href: '/report/template/list' },
    { key: 'report-record', label: '数据生成', href: '/report/record/list' },
  ] },
  { key: 'files', label: '文档生成', children: [
    { key: 'files-task', label: '文档生成任务', href: '/files/generate/task' },
  ] },
];

function CalcSidebar() {
  var pathname = usePathname();
  var isActive = function (href) {
    return pathname === href || pathname.indexOf(href + '/') === 0;
  };

  return (
    <aside className="portal-sidebar">
      <h2 className="portal-sidebar-title">
        计算与报表
      </h2>
      <ul className="portal-nav-list">
        {CALC_MENU.map(function (group) {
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

export default function CalcLayout({ children }) {
  return (
    <div className="portal-body">
      <CalcSidebar />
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
