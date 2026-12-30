import { describe, it, expect } from 'vitest';
import {
  buildPortalNavGroups,
  isKnownPortalHref,
  ADMIN_NAV_GROUPS,
  HEADER_USER_GROUPS,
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
    expect(labels).toContain('授权中心');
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

    var auth = groups.filter(function (g) { return g.label === '授权中心'; })[0];
    expect(auth.children).toHaveLength(1);
    expect(auth.children[0].href).toBe('/user/manage');
  });

  it('后台无可用菜单时回退静态 PORTAL_NAV', () => {
    var groups = buildPortalNavGroups([{ id: 9, name: '旧功能', top: 0, level: 1, router: '/deposit/wxa' }]);
    expect(groups).toBe(PORTAL_NAV);
    expect(buildPortalNavGroups([])).toBe(PORTAL_NAV);
  });

  it('ADMIN_NAV_GROUPS 管理区菜单分组完整且路由均已实现', () => {
    expect(ADMIN_NAV_GROUPS.map(function (g) { return g.label; })).toEqual([
      '组织与成员',
      '套餐与用量',
      '费用中心',
      '开放平台',
      '系统设置',
      '消息中心',
    ]);
    ADMIN_NAV_GROUPS.forEach(function (g) {
      expect(g.children.length).toBeGreaterThan(0);
      g.children.forEach(function (item) {
        expect(isKnownPortalHref(item.href)).toBe(true);
      });
    });
  });

  it('PORTAL_NAV 不再含 user 组（用户中心移至 Header 右上角）', () => {
    expect(PORTAL_NAV.some(function (g) { return g.key === 'user'; })).toBe(false);
  });

  it('HEADER_USER_GROUPS 按 finance/team/personal 分组，工单归 personal，每项带 icon', () => {
    expect(HEADER_USER_GROUPS.map(function (g) { return g.key; })).toEqual(['finance', 'team', 'personal']);
    var hrefs = [];
    HEADER_USER_GROUPS.forEach(function (g) {
      g.children.forEach(function (c) { hrefs.push(c.href); });
    });
    expect(hrefs).toEqual([
      '/user/finance/bills',
      '/user/manage',
      '/user/eiam/product',
      '/corp/info',
      '/case/workorder',
    ]);
    var personal = HEADER_USER_GROUPS.find(function (g) { return g.key === 'personal'; });
    expect(personal.children.map(function (c) { return c.href; })).toEqual(['/corp/info', '/case/workorder']);
    HEADER_USER_GROUPS.forEach(function (g) {
      expect(typeof g.icon).toBe('string');
      expect(g.icon.length).toBeGreaterThan(0);
    });
  });

  it('KNOWN_HREFS 仍注册 5 个用户中心 href（白名单不变）', () => {
    ['/user/finance/bills', '/user/manage', '/user/eiam/product', '/corp/info', '/case/workorder']
      .forEach(function (h) { expect(isKnownPortalHref(h)).toBe(true); });
  });
});
