import { describe, it, expect } from 'vitest';
import {
  buildPortalNavGroups,
  isKnownPortalHref,
  appendAdminPortalGroup,
  PORTAL_NAV,
} from '../lib/portalNav';

describe('portalNav（后端菜单树 + 白名单 + 超管管理区）', () => {
  it('isKnownPortalHref 识别已实现路由与动态路由', () => {
    expect(isKnownPortalHref('/user/manage')).toBe(true);
    expect(isKnownPortalHref('/user/manage/?tab=1')).toBe(true);
    expect(isKnownPortalHref('/user/finance/recharge/123')).toBe(true);
    expect(isKnownPortalHref('/bigdata/crawler/engine')).toBe(false);
    expect(isKnownPortalHref('/biz/flow/admin')).toBe(false);
  });

  it('buildPortalNavGroups 按 top 递归建树 + group 字符串分组 + 忽略 level 假设', () => {
    var menuList = [
      { id: 1, name: '通讯服务', top: 0, level: 1, sort: 1, group: '消息中心' },
      { id: 11, name: '短信服务', top: 1, level: 2, sort: 1, group: '消息中心' },
      { id: 111, name: '短信签名', top: 11, level: 3, sort: 1, group: '消息中心', router: '/devops/sms/sign' },
      { id: 112, name: '旧短信功能', top: 11, level: 3, sort: 2, group: '消息中心', router: '/bigdata/crawler/engine' },
      { id: 2, name: '用户管理', top: 0, level: 1, sort: 2, group: 'iam', router: '/user/manage' },
      { id: 3, name: '旧根菜单', top: 0, level: 1, sort: 3, router: '/deposit/wxa' },
    ];
    var groups = buildPortalNavGroups(menuList);
    expect(groups[0].label).toBe('概览');
    expect(groups[0].children[0].href).toBe('/');
    var labels = groups.map(function (g) { return g.label; });
    expect(labels).toContain('消息中心');
    expect(labels).toContain('授权与身份');
    expect(labels).not.toContain('其他服务');

    var cloud = groups.filter(function (g) { return g.label === '消息中心'; })[0];
    expect(cloud.children).toHaveLength(1);
    var serviceRoot = cloud.children[0];
    expect(serviceRoot.label).toBe('通讯服务');
    expect(serviceRoot.href).toBeFalsy();
    expect(serviceRoot.children).toHaveLength(1);
    var sms = serviceRoot.children[0];
    expect(sms.label).toBe('短信服务');
    expect(sms.href).toBeFalsy();
    expect(sms.children).toHaveLength(1);
    expect(sms.children[0].label).toBe('短信签名');
    expect(sms.children[0].href).toBe('/devops/sms/sign');

    var iam = groups.filter(function (g) { return g.label === '授权与身份'; })[0];
    expect(iam.children).toHaveLength(1);
    expect(iam.children[0].href).toBe('/user/manage');
  });

  it('后台无可用菜单时回退静态 PORTAL_NAV', () => {
    var groups = buildPortalNavGroups([{ id: 9, name: '旧功能', top: 0, level: 1, router: '/deposit/wxa' }]);
    expect(groups).toBe(PORTAL_NAV);
    expect(buildPortalNavGroups([])).toBe(PORTAL_NAV);
  });

  it('appendAdminPortalGroup 仅超管追加平台管理并去重', () => {
    var groups = buildPortalNavGroups([
      { id: 1, name: '用户管理', top: 0, level: 1, group: '用户中心', router: '/user/manage' },
    ]);
    expect(appendAdminPortalGroup(groups, false)).toBe(groups);
    var withAdmin = appendAdminPortalGroup(groups, true);
    expect(withAdmin.some(function (g) { return g.label === '平台管理'; })).toBe(true);
    var already = groups.concat([PORTAL_NAV.filter(function (g) { return g.key === 'manage'; })[0]]);
    expect(appendAdminPortalGroup(already, true).length).toBe(already.length);
  });
});
