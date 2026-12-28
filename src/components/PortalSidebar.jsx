'use client';

// PortalSidebar — 全局 SaaS 侧边导航（Linear 式分组 + 靛蓝选中指示）
// 菜单配置集中在 src/lib/portalNav.js
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { PORTAL_NAV } from '@/lib/portalNav';

export function PortalSidebar() {
  var pathname = usePathname() || '/';

  var isActive = function (href) {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.indexOf(href + '/') === 0;
  };

  return (
    <aside className="portal-sidebar">
      <nav aria-label="主导航">
        {PORTAL_NAV.map(function (group) {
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
