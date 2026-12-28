'use client';

// PortalSidebar — 全局 SaaS 侧边导航
// - 菜单来自后台 system/user/menu/list（经 buildPortalNavGroups 按 top 递归建树 + group 分组 + 白名单）
// - 支持折叠为 56px 图标栏；折叠态 hover/点击弹出 popup 子菜单（flyout）
// - 展开态支持任意层级菜单节点展开/收起；超管追加静态「平台管理」分组
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PORTAL_NAV, appendAdminPortalGroup } from '@/lib/portalNav';
import { usePortalMenu } from '@/lib/usePortalMenu';
import { useQuery } from '@/lib/query';
import { useAuth } from '@/lib/auth';
import HttpPost from '@/lib/request';

var COLLAPSE_KEY = 'portal_sidebar_collapsed';

function isHrefActive(pathname, href) {
  if (!href) return false;
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.indexOf(href + '/') === 0;
}

function containsActive(pathname, node) {
  if (!node) return false;
  if (node.href && isHrefActive(pathname, node.href)) return true;
  var kids = node.children || [];
  for (var i = 0; i < kids.length; i++) {
    if (containsActive(pathname, kids[i])) return true;
  }
  return false;
}

function firstMark(label) {
  var text = String(label || '').trim();
  if (!text) return '·';
  return text.charAt(0).toUpperCase();
}

function PortalNavNode({ node, pathname, depth, onNavigate }) {
  var hasChildren = !!(node.children && node.children.length);
  var active = hasChildren ? containsActive(pathname, node) : isHrefActive(pathname, node.href);
  var [open, setOpen] = useState(function () {
    if (!hasChildren) return false;
    return active || depth <= 0;
  });

  useEffect(function () {
    if (active) setOpen(true);
  }, [active]);

  if (!hasChildren) {
    if (!node.href) return null;
    return (
      <li className="portal-nav-node">
        <Link
          href={node.href}
          prefetch={false}
          aria-current={active ? 'page' : undefined}
          className={active ? 'portal-nav-link is-active' : 'portal-nav-link'}
          onClick={onNavigate}
        >
          {node.label}
        </Link>
      </li>
    );
  }

  return (
    <li className="portal-nav-node">
      {node.href ? (
        <div className="portal-nav-row">
          <Link
            href={node.href}
            prefetch={false}
            aria-current={isHrefActive(pathname, node.href) ? 'page' : undefined}
            className={isHrefActive(pathname, node.href) ? 'portal-nav-link is-active' : 'portal-nav-link'}
            onClick={onNavigate}
          >
            {node.label}
          </Link>
          <button
            type="button"
            className="portal-nav-caret-btn"
            aria-label={open ? '收起' : '展开'}
            aria-expanded={open}
            onClick={function () { setOpen(!open); }}
          >
            <span className={open ? 'portal-nav-caret is-open' : 'portal-nav-caret'} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={'portal-nav-row-btn' + (active ? ' has-active' : '')}
          aria-expanded={open}
          onClick={function () { setOpen(!open); }}
        >
          <span className="portal-nav-row-label">{node.label}</span>
          <span className={open ? 'portal-nav-caret is-open' : 'portal-nav-caret'} />
        </button>
      )}
      {open && (
        <ul className="portal-nav-children">
          {(node.children || []).map(function (child) {
            return (
              <PortalNavNode
                key={child.key}
                node={child}
                pathname={pathname}
                depth={depth + 1}
                onNavigate={onNavigate}
              />
            );
          })}
        </ul>
      )}
    </li>
  );
}

export function PortalSidebar() {
  var pathname = usePathname() || '/';
  var auth = useAuth();
  var menu = usePortalMenu();
  var [collapsed, setCollapsed] = useState(false);
  var [flyoutKey, setFlyoutKey] = useState(null);

  useEffect(function () {
    try {
      if (localStorage.getItem(COLLAPSE_KEY) === '1') setCollapsed(true);
    } catch (e) {}
  }, []);

  var userQuery = useQuery({
    queryKey: ['userCurrent'],
    queryFn: function () {
      return HttpPost('system/user/current', {});
    },
    enabled: !!(auth && auth.isAuthed),
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  var user = (userQuery.data && userQuery.data.data) || {};
  var isSuper = !!(user && user.superUser);
  var groups = appendAdminPortalGroup(menu.groups || PORTAL_NAV, isSuper);

  var toggleCollapsed = function () {
    setFlyoutKey(null);
    setCollapsed(function (prev) {
      var next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0');
      } catch (e) {}
      return next;
    });
  };

  return (
    <aside className={'portal-sidebar' + (collapsed ? ' is-collapsed' : '')}>
      <div className="portal-sidebar-head">
        {!collapsed && <span className="portal-sidebar-title">导航</span>}
        <button
          type="button"
          className="portal-collapse-btn"
          aria-label={collapsed ? '展开侧边栏' : '折叠侧边栏'}
          title={collapsed ? '展开侧边栏' : '折叠侧边栏'}
          onClick={toggleCollapsed}
        >
          {collapsed ? (
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M3 3.5V12.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}
        </button>
      </div>

      {collapsed ? (
        <nav aria-label="主导航" className="portal-rail">
          {groups.map(function (group) {
            var open = flyoutKey === group.key;
            return (
              <div
                key={group.key}
                className="portal-rail-item"
                onMouseEnter={function () { setFlyoutKey(group.key); }}
                onMouseLeave={function () {
                  setFlyoutKey(function (cur) { return cur === group.key ? null : cur; });
                }}
              >
                <button
                  type="button"
                  className={'portal-rail-btn' + (open ? ' is-open' : '')}
                  aria-label={group.label}
                  title={group.label}
                  aria-expanded={open}
                  onFocus={function () { setFlyoutKey(group.key); }}
                  onClick={function () { setFlyoutKey(open ? null : group.key); }}
                >
                  <span className="portal-rail-mark">{firstMark(group.label)}</span>
                </button>
                {open && (
                  <div className="portal-flyout" role="menu" aria-label={group.label}>
                    <div className="portal-flyout-title">{group.label}</div>
                    <ul className="portal-nav-list portal-flyout-list">
                      {(group.children || []).map(function (item) {
                        return (
                          <PortalNavNode
                            key={item.key}
                            node={item}
                            pathname={pathname}
                            depth={0}
                            onNavigate={function () { setFlyoutKey(null); }}
                          />
                        );
                      })}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      ) : (
        <nav aria-label="主导航" className="portal-sidebar-nav">
          {groups.map(function (group) {
            return (
              <details key={group.key} className="portal-nav-group" open>
                <summary className="portal-nav-label">{group.label}</summary>
                <ul className="portal-nav-list">
                  {(group.children || []).map(function (item) {
                    return (
                      <PortalNavNode
                        key={item.key}
                        node={item}
                        pathname={pathname}
                        depth={0}
                      />
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </nav>
      )}
    </aside>
  );
}

export default PortalSidebar;
