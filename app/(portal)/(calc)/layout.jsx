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
        计算与报表
      </h2>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {CALC_MENU.map(function (group) {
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

export default function CalcLayout({ children }) {
  return (
    <div style={{ flex: 1, minWidth: 0, display: 'flex' }}>
      <CalcSidebar />
      <main style={{ flex: 1, minWidth: 0, padding: 'var(--space-lg, 24px)' }}>
        <Suspense fallback={<div style={{ padding: 24, background: 'var(--bg-tertiary, #f5f5f5)' }} />}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}
