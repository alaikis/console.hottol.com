'use client';

// MenuSearch — Header 菜单搜索（命令面板风格，支持 Ctrl/Cmd+K）
// 数据来源：后台菜单树（usePortalMenu）+ 静态 PORTAL_NAV + 超管管理区 ADMIN_NAV_GROUPS
import { useEffect, useMemo, useRef, useState } from 'react';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';
import { Search, CornerDownLeft } from 'lucide-react';
import { ModalRoot, ModalContainer, ModalBody } from '@/components/Modal';
import { PORTAL_NAV, ADMIN_NAV_GROUPS } from '@/lib/portalNav';
import { usePortalMenu } from '@/lib/usePortalMenu';

function isManageGroup(g) {
  if (!g) return true;
  if (g.key === 'manage' || g.key === 'admin-manage') return true;
  if (g.label === '平台管理') return true;
  var children = g.children || [];
  if (children.length > 0 && children.every(function (n) { return n.href && n.href.indexOf('/manage') === 0; })) return true;
  return false;
}

function flattenEntries(groups) {
  var out = [];
  var seen = {};
  var pushNode = function (node, groupLabel) {
    if (!node) return;
    if (node.href && node.href !== '#' && !seen[node.href]) {
      seen[node.href] = true;
      var label = node.label || node.href;
      out.push({
        key: node.key || node.href,
        label: i18nText(label),
        rawLabel: String(label),
        href: node.href,
        group: groupLabel,
        search: (String(label) + ' ' + String(node.href) + ' ' + groupLabel).toLowerCase(),
      });
    }
    (node.children || []).forEach(function (child) { pushNode(child, groupLabel); });
  };
  (groups || []).forEach(function (group) {
    var groupLabel = i18nText(group.label || '');
    (group.children || []).forEach(function (item) { pushNode(item, groupLabel); });
  });
  return out;
}

export function MenuSearch({ isSuper }) { useI18nTick();
  var menu = usePortalMenu();
  var [open, setOpen] = useState(false);
  var [query, setQuery] = useState('');
  var [active, setActive] = useState(0);
  var inputRef = useRef(null);

  var entries = useMemo(function () {
    var baseGroups = (menu.groups && menu.groups.length ? menu.groups : PORTAL_NAV).filter(function (g) { return !isManageGroup(g); });
    var list = flattenEntries(baseGroups);
    if (isSuper) {
      var existing = {};
      list.forEach(function (e) { existing[e.href] = true; });
      var adminEntries = flattenEntries(ADMIN_NAV_GROUPS).filter(function (e) { return !existing[e.href]; });
      list = list.concat(adminEntries);
    }
    return list;
  }, [menu.groups, isSuper]);

  var results = useMemo(function () {
    var q = query.trim().toLowerCase();
    if (!q) return entries.slice(0, 60);
    return entries.filter(function (e) { return e.search.indexOf(q) >= 0; }).slice(0, 80);
  }, [entries, query]);

  var activeIdx = results.length ? Math.min(active, results.length - 1) : 0;

  useEffect(function () {
    var onKey = function (e) {
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(function (v) { return !v; });
      }
    };
    window.addEventListener('keydown', onKey);
    return function () { window.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(function () {
    if (!open) return;
    setQuery('');
    setActive(0);
    var timer = setTimeout(function () {
      if (inputRef.current) inputRef.current.focus();
    }, 40);
    return function () { clearTimeout(timer); };
  }, [open]);

  var go = function (item) {
    if (!item) return;
    setOpen(false);
    window.location.href = item.href;
  };

  var onInputKeyDown = function (e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive(function (i) { return results.length ? (Math.min(i, results.length - 1) + 1) % results.length : 0; });
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive(function (i) { return results.length ? (Math.min(i, results.length - 1) - 1 + results.length) % results.length : 0; });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[activeIdx]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className="portal-search-trigger"
        aria-label={i18nText('搜索菜单')}
        title={i18nText('搜索菜单') + ' (Ctrl+K)'}
        onClick={function () { setOpen(true); }}
      >
        <Search size={14} strokeWidth={1.75} aria-hidden="true" />
        <span className="portal-search-trigger-text">{i18nText('搜索菜单...')}</span>
        <kbd className="portal-search-kbd">Ctrl K</kbd>
      </button>

      <ModalRoot isOpen={open} onClose={function () { setOpen(false); }}>
        <ModalContainer className="portal-search-dialog">
          <ModalBody className="portal-search-body">
            <div className="portal-search-input-wrap">
              <Search size={16} strokeWidth={1.75} aria-hidden="true" />
              <input
                ref={inputRef}
                className="portal-search-input"
                type="text"
                value={query}
                onChange={function (e) { setQuery(e.target.value); setActive(0); }}
                onKeyDown={onInputKeyDown}
                placeholder={i18nText('搜索服务、页面或路由...')}
                aria-label={i18nText('搜索菜单')}
                autoComplete="off"
              />
              <kbd className="portal-search-kbd">Esc</kbd>
            </div>

            <div className="portal-search-results" role="listbox" aria-label={i18nText('菜单搜索结果')}>
              {results.length === 0 ? (
                <div className="portal-search-empty">{i18nText('未找到匹配的菜单')}</div>
              ) : (
                results.map(function (item, idx) {
                  var isActive = idx === activeIdx;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      role="option"
                      aria-selected={isActive}
                      className={'portal-search-item' + (isActive ? ' is-active' : '')}
                      onMouseEnter={function () { setActive(idx); }}
                      onClick={function () { setOpen(false); }}
                    >
                      <span className="portal-search-item-main">
                        <span className="portal-search-item-label">{item.label}</span>
                        <span className="portal-search-item-href">{item.href}</span>
                      </span>
                      <span className="portal-search-item-group">{item.group}</span>
                    </a>
                  );
                })
              )}
            </div>

            <div className="portal-search-foot">
              <span><kbd className="portal-search-kbd">↑</kbd><kbd className="portal-search-kbd">↓</kbd> {i18nText('选择')}</span>
              <span><kbd className="portal-search-kbd"><CornerDownLeft size={10} strokeWidth={1.75} /></kbd> {i18nText('打开')}</span>
              <span><kbd className="portal-search-kbd">Esc</kbd> {i18nText('关闭')}</span>
            </div>
          </ModalBody>
        </ModalContainer>
      </ModalRoot>
    </>
  );
}

export default MenuSearch;
