'use client';

// PortalSidebar — 全局 SaaS 侧边导航（后台菜单 API 驱动 + 已知路由白名单，Linear 式分组）
// 菜单来源：system/user/menu/list（经 buildPortalNavGroups 映射；接口异常/空时回退静态 PORTAL_NAV）
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PORTAL_NAV } from '@/lib/portalNav';
import { usePortalMenu } from '@/lib/usePortalMenu';

export function PortalSidebar() {
  var pathname = usePathname() || '/';
  var menu = usePortalMenu();
  var groups = menu.groups || PORTAL_NAV;

  var isActive = function (href) {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.indexOf(href + '/') === 0;
  };

  return (
    <aside className="portal-sidebar">
      <nav aria-label="主导航">
        {groups.map(function (group) {
          return (
            <details key={group.key} className="portal-nav-group" open>
              <summary className="portal-nav-label">{group.label}</summary>
              <ul className="portal-nav-list">
                {group.children.map(function (item) {
                  var active = isActive(item.href);
                  return (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        prefetch={false}
                        aria-current={active ? 'page' : undefined}
                        className={active ? 'portal-nav-link is-active' : 'portal-nav-link'}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </nav>
    </aside>
  );
}

export default PortalSidebar;
