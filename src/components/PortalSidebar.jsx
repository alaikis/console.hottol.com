'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// PortalSidebar — 全局 SaaS 侧边导航
// - 菜单来自后台 system/user/menu/list（经 buildPortalNavGroups 按 top 递归建树 + group 分组 + 白名单）
// - 支持折叠为 56px 图标栏；折叠态 hover/点击弹出 popup 子菜单（flyout）
// - 展开态支持任意层级菜单节点展开/收起；超管追加静态「平台管理」分组
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Shield,
  MessageSquare,
  HardDrive,
  BarChart3,
  Clock,
  Workflow,
  Network,
  Languages,
  Boxes,
  Settings,
  Package,
  CreditCard,
  Code2,
} from 'lucide-react';
import { PORTAL_NAV } from '@/lib/portalNav';
import { usePortalMenu } from '@/lib/usePortalMenu';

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

function resolveGroupIcon(group) {
  var label = String((group && group.label) || '');
  var key = String((group && group.key) || '');
  var text = label + ' ' + key;
  if (/概览|工作台|overview/.test(text)) return LayoutDashboard;
  if (/IAM|授权|身份|用户中心|用户/.test(text)) return Shield;
  if (/消息|通讯|云服务|message|messaging/.test(text)) return MessageSquare;
  if (/文件|存储|file|storage/.test(text)) return HardDrive;
  if (/报表|统计|report/.test(text)) return BarChart3;
  if (/计算|调度|运营|scheduler/.test(text)) return Clock;
  if (/工作流|流程|运维|workflow/.test(text)) return Workflow;
  if (/网络|INP|inp|network/.test(text)) return Network;
  if (/AI|翻译|语料|智能|ai|translate/.test(text)) return Languages;
  if (/平台管理|管理|设置|system/.test(text)) return Settings;
  if (/套餐|package/.test(text)) return Package;
  if (/费用|计费|账单|finance|billing/.test(text)) return CreditCard;
  if (/开放|授权与应用|code|open/.test(text)) return Code2;
  return Boxes;
}

// 折叠态 popup 子菜单节点：多层级联 popup（不在行内缩进）
function FlyoutNavNode({ node, pathname, onNavigate }) { useI18nTick();
  var hasChildren = !!(node.children && node.children.length);
  var [open, setOpen] = useState(false);
  var closeTimer = useRef(null);
  var openNow = function () {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpen(true);
  };
  var scheduleClose = function () {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(function () {
      closeTimer.current = null;
      setOpen(false);
    }, 220);
  };
  useEffect(function () {
    return function () {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  if (!hasChildren) {
    if (!node.href) return null;
    var active = isHrefActive(pathname, node.href);
    return (
      <li className="portal-flyout-node">
        <Link
          href={node.href}
          prefetch={false}
          aria-current={active ? 'page' : undefined}
          className={active ? 'portal-flyout-link is-active' : 'portal-flyout-link'}
          onClick={onNavigate}
        >
          {t(node.label)}
        </Link>
      </li>
    );
  }

  var activeDesc = containsActive(pathname, node);
  return (
    <li
      className="portal-flyout-node"
      onMouseEnter={openNow}
      onMouseLeave={scheduleClose}
    >
      {node.href ? (
        <div className="portal-nav-row">
          <Link
            href={node.href}
            prefetch={false}
            aria-current={isHrefActive(pathname, node.href) ? 'page' : undefined}
            className={isHrefActive(pathname, node.href) ? 'portal-flyout-link is-active' : 'portal-flyout-link'}
            onClick={onNavigate}
          >
            {t(node.label)}
          </Link>
          <button
            type="button"
            className="portal-nav-caret-btn"
            aria-label={open ? t('收起') : t('展开')}
            aria-expanded={open}
            onFocus={openNow}
            onClick={function () { setOpen(!open); }}
          >
            <span className={open ? 'portal-nav-caret is-open' : 'portal-nav-caret'} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={'portal-flyout-row' + (open ? ' is-open' : '') + (activeDesc ? ' is-active' : '')}
          aria-expanded={open}
          onFocus={openNow}
          onClick={function () { setOpen(!open); }}
        >
          <span className="portal-nav-row-label">{t(node.label)}</span>
          <span className={open ? 'portal-nav-caret is-open' : 'portal-nav-caret'} />
        </button>
      )}
      {open && (
        <div
          className="portal-flyout-sub"
          onMouseEnter={openNow}
          onMouseLeave={scheduleClose}
        >
          <div className="portal-flyout" role="menu" aria-label={t(node.label)}>
            <div className="portal-flyout-title">{t(node.label)}</div>
            <ul className="portal-nav-list portal-flyout-list">
              {(node.children || []).map(function (child) {
                return (
                  <FlyoutNavNode
                    key={child.key}
                    node={child}
                    pathname={pathname}
                    onNavigate={onNavigate}
                  />
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </li>
  );
}

function PortalNavNode({ node, pathname, depth, onNavigate }) { useI18nTick();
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
          {t(node.label)}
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
            {t(node.label)}
          </Link>
          <button
            type="button"
            className="portal-nav-caret-btn"
            aria-label={open ? t('收起') : t('展开')}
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
          <span className="portal-nav-row-label">{t(node.label)}</span>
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

export function PortalSidebar() { useI18nTick();
  var pathname = usePathname() || '/';
  var menu = usePortalMenu();
  var [collapsed, setCollapsed] = useState(false);
  var [flyoutKey, setFlyoutKey] = useState(null);
  var railTimer = useRef(null);

  useEffect(function () {
    try {
      if (localStorage.getItem(COLLAPSE_KEY) === '1') setCollapsed(true);
    } catch (e) {}
  }, []);

  useEffect(function () {
    return function () {
      if (railTimer.current) clearTimeout(railTimer.current);
    };
  }, []);

  var openRail = function (key) {
    if (railTimer.current) {
      clearTimeout(railTimer.current);
      railTimer.current = null;
    }
    setFlyoutKey(key);
  };
  var scheduleCloseRail = function (key) {
    if (railTimer.current) clearTimeout(railTimer.current);
    railTimer.current = setTimeout(function () {
      railTimer.current = null;
      setFlyoutKey(function (cur) { return cur === key ? null : cur; });
    }, 220);
  };

  // 平台管理菜单已移至 Header 右侧「管理区」Dropdown（仅超管），侧边栏不再展示
  var groups = (menu.groups || PORTAL_NAV).filter(function (g) {
    if (!g) return false;
    if (g.key === 'manage' || g.key === 'admin-manage') return false;
    if (g.label === '平台管理') return false;
    var children = g.children || [];
    if (children.length > 0 && children.every(function (n) { return n.href && n.href.indexOf('/manage') === 0; })) return false;
    return true;
  });

  var toggleCollapsed = function () {
    if (railTimer.current) {
      clearTimeout(railTimer.current);
      railTimer.current = null;
    }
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
        {!collapsed && <span className="portal-sidebar-title">{t("导航")}</span>}
        <button
          type="button"
          className="portal-collapse-btn"
          aria-label={collapsed ? t('展开侧边栏') : t('折叠侧边栏')}
          title={collapsed ? t('展开侧边栏') : t('折叠侧边栏')}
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
        <nav aria-label={t("主导航")} className="portal-rail">
          {groups.map(function (group) {
            var open = flyoutKey === group.key;
            var GroupIcon = resolveGroupIcon(group);
            return (
              <div
                key={group.key}
                className="portal-rail-item"
                onMouseEnter={function () { openRail(group.key); }}
                onMouseLeave={function () { scheduleCloseRail(group.key); }}
              >
                <button
                  type="button"
                  className={'portal-rail-btn' + (open ? ' is-open' : '')}
                  aria-label={t(group.label)}
                  title={t(group.label)}
                  aria-expanded={open}
                  onFocus={function () { openRail(group.key); }}
                  onClick={function () { open ? setFlyoutKey(null) : openRail(group.key); }}
                >
                  <span className="portal-rail-mark" aria-hidden="true">
                    <GroupIcon size={15} strokeWidth={1.75} />
                  </span>
                </button>
                {open && (
                  <div
                    className="portal-flyout"
                    role="menu"
                    aria-label={t(group.label)}
                    onMouseEnter={function () { openRail(group.key); }}
                    onMouseLeave={function () { scheduleCloseRail(group.key); }}
                  >
                    <div className="portal-flyout-title">
                      <span className="portal-nav-label-icon" aria-hidden="true">
                        <GroupIcon size={13} strokeWidth={1.75} />
                      </span>
                      <span>{t(group.label)}</span>
                    </div>
                    <ul className="portal-nav-list portal-flyout-list">
                      {(group.children || []).map(function (item) {
                        return (
                          <FlyoutNavNode
                            key={item.key}
                            node={item}
                            pathname={pathname}
                            onNavigate={function () {
                              if (railTimer.current) {
                                clearTimeout(railTimer.current);
                                railTimer.current = null;
                              }
                              setFlyoutKey(null);
                            }}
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
        <nav aria-label={t("主导航")} className="portal-sidebar-nav">
          {groups.map(function (group) {
            var GroupIcon = resolveGroupIcon(group);
            return (
              <details key={group.key} className="portal-nav-group" open>
                <summary className="portal-nav-label">
                  <span className="portal-nav-label-icon" aria-hidden="true">
                    <GroupIcon size={13} strokeWidth={1.75} />
                  </span>
                  <span>{t(group.label)}</span>
                </summary>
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
