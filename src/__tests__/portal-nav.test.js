import { describe, it, expect } from 'vitest';
import { buildPortalNavGroups, isKnownPortalHref, PORTAL_NAV } from '../lib/portalNav';

describe('portalNav（后台菜单 → 侧边栏分组 + 白名单）', () => {
  it('isKnownPortalHref 识别已实现路由与动态路由', () => {
    expect(isKnownPortalHref('/user/manage')).toBe(true);
    expect(isKnownPortalHref('/user/manage/?tab=1')).toBe(true);
    expect(isKnownPortalHref('/user/finance/recharge/123')).toBe(true);
    expect(isKnownPortalHref('/bigdata/crawler/engine')).toBe(false);
    expect(isKnownPortalHref('/biz/flow/admin')).toBe(false);
  });

  it('buildPortalNavGroups 按后台 level1 分组 + 白名单过滤历史菜单', () => {
    var menuList = [
      { id: 1, name: '用户中心', level: 1 },
      { id: 11, name: '用户管理', level: 2, group: 1, router: '/user/manage' },
      { id: 12, name: '旧功能', level: 2, group: 1, router: '/bigdata/crawler/engine' },
      { id: 2, name: '云服务', level: 1 },
      { id: 21, name: '短信签名', level: 2, group: 2, redirect_url: '/devops/sms/sign' },
      { id: 22, name: '短信签名', level: 2, group: 2, redirect_url: '/devops/sms/sign' },
      { id: 31, name: '计划任务', level: 2, group: 99, router: '/calc/scheduler/home' },
    ];
    var groups = buildPortalNavGroups(menuList);
    expect(groups[0].label).toBe('概览');
    expect(groups[0].children[0].href).toBe('/');
    expect(groups.map(function (g) { return g.label; })).toEqual(['概览', '用户中心', '云服务', '其他服务']);

    var userGroup = groups[1];
    expect(userGroup.children).toHaveLength(1);
    expect(userGroup.children[0].label).toBe('用户管理');
    expect(userGroup.children[0].href).toBe('/user/manage');

    var cloudGroup = groups[2];
    expect(cloudGroup.children).toHaveLength(1);
    expect(cloudGroup.children[0].href).toBe('/devops/sms/sign');

    var other = groups[3];
    expect(other.children[0].href).toBe('/calc/scheduler/home');
  });

  it('后台无可用菜单时回退静态 PORTAL_NAV', () => {
    var groups = buildPortalNavGroups([{ id: 9, name: '旧功能', level: 2, router: '/deposit/wxa' }]);
    expect(groups).toBe(PORTAL_NAV);
  });
});
