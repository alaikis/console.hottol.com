'use client';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';

// / — 仪表盘 Home（'use client' + React Query + HeroUI）
// 对齐 v1 Home：用户信息 + 服务导航网格 + 订单统计 + 财务统计 + 近期订单 + 用量概览（配额/余额）
// API：system/user/current + system/user/menu/list + system/order/list + system/transaction/list
//      + getDashboardOverview（/quota/usage + /billing/balance，Promise.allSettled 降级）
import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@/lib/query';
import { Button, ProgressCircle, Spinner, Alert } from '@heroui/react';
import { useAuth } from '@/lib/auth';
import apis from '@/lib/apis';
import HttpPost from '@/lib/request';
import { PORTAL_NAV } from '@/lib/portalNav';
import { usePortalMenu } from '@/lib/usePortalMenu';

// 资源中文元信息（对齐 v1 resourceMetaFor）
function resourceMetaFor(resource) {
  var map = {
    sms: { label: i18nText('短信'), unit: i18nText('条') },
    email: { label: i18nText('邮件'), unit: i18nText('封') },
    storage: { label: i18nText('存储'), unit: 'MB' },
    api_call: { label: i18nText('API 调用'), unit: i18nText('次') },
  };
  return map[resource] || { label: resource, unit: '' };
}

// 配额占用百分比（不限量返回 0；超过 100 截断为 100，对齐 v1 quotaPercent）
function quotaPercent(item) {
  if (!item || item.unlimited || !item.limit) return 0;
  var pct = Math.round((item.used / item.limit) * 100);
  return pct > 100 ? 100 : pct;
}

export default function HomePage() { useI18nTick();
  var auth = useAuth();
  var queryClient = useQueryClient();
  var [reload, setReload] = useState(0);

  // 当前用户（对齐 v1 getUserInfo → system/user/current）
  var userQuery = useQuery({
    queryKey: ['userCurrent'],
    queryFn: function () {
      return HttpPost('system/user/current', {});
    },
  });
  var user = (userQuery.data && userQuery.data.data) || {};
  var isSuper = !!(user && user.superUser);

  // 用户菜单（与全局侧边栏共用 system/user/menu/list 查询，白名单过滤由 isKnownPortalHref 保证）
  var portalMenu = usePortalMenu();

  // 订单统计（对齐 v1 getOrderStats → system/order/list）
  var orderQuery = useQuery({
    queryKey: ['orderStats'],
    queryFn: function () {
      return HttpPost('system/order/list', { pageNumber: 1, pageSize: 1000 });
    },
  });
  var orders = (orderQuery.data && orderQuery.data.data && orderQuery.data.data.data) || [];
  var orderTotal = (orderQuery.data && orderQuery.data.data && orderQuery.data.data.total) || 0;
  var orderPending = orders.filter(function (o) { return !o.fulfill; }).length;
  var orderCompleted = orders.filter(function (o) { return !!o.fulfill; }).length;

  // 财务统计（对齐 v1 getFinanceStats → system/transaction/list）
  var financeQuery = useQuery({
    queryKey: ['financeStats'],
    queryFn: function () {
      return HttpPost('system/transaction/list', { pageNumber: 1, pageSize: 1000 });
    },
  });
  var transactions = (financeQuery.data && financeQuery.data.data && financeQuery.data.data.data) || [];
  var financeTotalAmount = transactions.reduce(function (sum, t) {
    return sum + Math.abs(parseFloat(t.amount) || 0);
  }, 0);
  var financePendingAmount = transactions
    .filter(function (t) { return !t.effected; })
    .reduce(function (sum, t) {
      return sum + Math.abs(parseFloat(t.amount) || 0);
    }, 0);

  // 近期订单（对齐 v1 getRecentOrders → system/order/list pageSize 10）
  var recentQuery = useQuery({
    queryKey: ['recentOrders'],
    queryFn: function () {
      return HttpPost('system/order/list', { pageNumber: 1, pageSize: 10 });
    },
  });
  var recentOrders = (recentQuery.data && recentQuery.data.data && recentQuery.data.data.data) || [];

  // 用量概览（对齐 v1 getDashboardOverview，仅 superUser）
  var dashboardQuery = useQuery({
    queryKey: ['dashboardOverview', reload],
    queryFn: function () {
      return apis.getDashboardOverview();
    },
    enabled: isSuper,
  });
  var quotaUsage = (dashboardQuery.data && Array.isArray(dashboardQuery.data.quota)) ? dashboardQuery.data.quota : [];
  var balanceInfo = (dashboardQuery.data && dashboardQuery.data.balance) || {};
  var quotaState = dashboardQuery.isLoading ? 'loading' : (dashboardQuery.isError ? 'fail' : (isSuper ? 'ok' : 'skip'));
  var balanceState = dashboardQuery.isLoading ? 'loading' : (dashboardQuery.isError ? 'fail' : (isSuper ? 'ok' : 'skip'));

  // 服务分组：复用侧边栏的菜单树（top 递归 + group 分组 + 已实现路由白名单），拍平每组叶子用于服务卡片
  var groups = function () {
    var source = (portalMenu.groups && portalMenu.groups.length) ? portalMenu.groups : PORTAL_NAV;
    var leavesOf = function (nodes, out) {
      (nodes || []).forEach(function (n) {
        if (n.children && n.children.length) leavesOf(n.children, out);
        else if (n.href) out.push({ id: n.key, name: n.label, router: n.href, redirect_url: n.href, icon: n.icon || '' });
      });
      return out;
    };
    return source
      .filter(function (g) { return g.key !== 'overview'; })
      .map(function (g) {
        return {
          parent: { id: g.key, name: g.label, icon: '' },
          children: leavesOf(g.children, []),
        };
      })
      .filter(function (g) { return g.children.length > 0; });
  };
  var serviceGroups = groups();

  var cardStyle = {
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--surface)',
  };

  // 统计卡片
  var statCards = [
    { key: 'orderTotal', label: i18nText('订单总数'), value: orderTotal, sub: i18nText('全部') },
    { key: 'orderPending', label: i18nText('待处理订单'), value: orderPending, sub: i18nText('未完成') },
    { key: 'orderCompleted', label: i18nText('已完成订单'), value: orderCompleted, sub: i18nText('已完成') },
    { key: 'financeTotal', label: i18nText('累计交易金额'), value: '¥' + financeTotalAmount.toFixed(2), sub: i18nText('全部') },
    { key: 'financePending', label: i18nText('待生效金额'), value: '¥' + financePendingAmount.toFixed(2), sub: i18nText('未生效') },
  ];

  return (
    <div style={{ width: '100%' }}>
      {/* 欢迎区 */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
          {i18nText("工作台")}
        </h1>
        <div style={{ marginTop: 6, color: 'var(--text-tertiary)', fontSize: 13 }}>
          {user.nickName || (auth && auth.claims && auth.claims.User) || i18nText('用户')}
          {isSuper ? i18nText(' · 超级管理员') : ''}
        </div>
      </div>

      {/* 统计卡片 */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        {statCards.map(function (c) {
          return (
            <div key={c.key} style={{
              flex: 1, minWidth: 160, padding: 'var(--space-md, 16px)',
              ...cardStyle,
            }}>
              <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{c.label}</div>
              <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em', color: 'var(--text-primary)', marginTop: 6 }}>
                {c.value}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>{c.sub}</div>
            </div>
          );
        })}
      </div>

      {/* 用量概览（仅 superUser） */}
      {isSuper && (
        <div style={{ marginBottom: 24, padding: 'var(--space-md, 16px)', ...cardStyle }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary, #171717)' }}>
            {i18nText("用量概览")}
          </h2>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {/* 余额 + 单价 */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 13, color: 'var(--text-secondary, #525252)', marginBottom: 6 }}>{i18nText("当前余额（元）")}</div>
              {balanceState === 'loading' ? (
                <div style={{ textAlign: 'center', padding: 20 }}><Spinner size="md" /></div>
              ) : balanceState === 'fail' ? (
                <Alert color="warning" variant="soft">{i18nText("余额加载失败")}</Alert>
              ) : (
                <>
                  <div style={{ fontSize: 30, fontWeight: 700, color: 'var(--text-primary, #171717)', lineHeight: 1.2 }}>
                    ¥{Number(balanceInfo.balance || 0).toFixed(2)}
                  </div>
                  <Link href="/user/finance/recharge" style={{ fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
                    {i18nText("去充值")}
                  </Link>
                </>
              )}
            </div>
            {/* 配额占用 */}
            <div style={{ flex: 2, minWidth: 320 }}>
              {quotaState === 'loading' ? (
                <div style={{ textAlign: 'center', padding: 20 }}><Spinner size="md" /></div>
              ) : quotaState === 'fail' ? (
                <Alert color="warning" variant="soft">
                  <span>{i18nText("配额加载失败")} <Button size="sm" variant="link" onPress={function () { setReload(function (n) { return n + 1; }); }}>{i18nText("重新加载")}</Button></span>
                </Alert>
              ) : quotaUsage.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-tertiary, #737373)', fontSize: 13 }}>
                  {i18nText("暂无配额数据")}
                  <div style={{ marginTop: 12 }}>
                    <Link href="/manage/quota">
                      <Button size="sm" color="primary">{i18nText("去管理面配置配额")}</Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  {quotaUsage.map(function (item) {
                    var meta = resourceMetaFor(item.resource);
                    var pct = quotaPercent(item);
                    return (
                      <div key={item.resource} style={{ textAlign: 'center', minWidth: 100 }}>
                        <ProgressCircle
                          variant="circle"
                          size="sm"
                          value={item.unlimited ? 100 : pct}
                          aria-label={meta.label}
                          valueText={item.unlimited ? '∞' : pct + '%'}
                        />
                        <div style={{ fontSize: 12, color: 'var(--text-primary, #171717)', fontWeight: 500, marginTop: 4 }}>{meta.label}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-tertiary, #737373)' }}>
                          {item.unlimited ? i18nText('不限量') : i18nText('已用 ') + item.used + ' / ' + item.limit + ' ' + meta.unit}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 服务导航 */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary, #171717)' }}>
          {i18nText("服务导航")}
        </h2>
        {portalMenu.isLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>
        ) : serviceGroups.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-tertiary, #737373)', fontSize: 14 }}>
            {i18nText("暂无可用服务")}
          </div>
        ) : (
          serviceGroups.map(function (group) {
            return (
              <div key={group.parent.id} style={{ marginBottom: 16 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', marginBottom: 8, paddingBottom: 6,
                  borderBottom: '1px solid var(--border, #e8e8e8)',
                }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #171717)' }}>{i18nText(group.parent.name)}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-tertiary, #737373)', marginLeft: 6 }}>
                    {group.children.length} {i18nText("个服务")}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {group.children.map(function (child) {
                    var href = child.redirect_url || child.router;
                    return (
                      <Link key={child.id} href={href} prefetch={false} style={{ textDecoration: 'none' }}>
                        <div style={{
                          padding: '8px 12px', borderRadius: 'var(--radius, 8px)',
                          border: '1px solid var(--border, #e8e8e8)', background: 'var(--bg, #fff)',
                          color: 'var(--text-secondary, #525252)', fontSize: 13,
                          transition: 'border-color 0.15s ease, background 0.15s ease',
                        }}>
                          {i18nText(child.name)}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 近期订单 */}
      {recentOrders.length > 0 && (
        <div style={{ padding: 'var(--space-md, 16px)', ...cardStyle }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 12px', color: 'var(--text-primary, #171717)' }}>
            {i18nText("近期订单")}
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentOrders.map(function (o, idx) {
              return (
                <div key={o.id || idx} style={{
                  display: 'flex', justifyContent: 'space-between', padding: '8px 0',
                  borderBottom: '1px solid var(--border, #f0f0f0)', fontSize: 13,
                }}>
                  <span style={{ color: 'var(--text-secondary, #525252)' }}>
                    #{o.id} {o.product_name || o.name || ''}
                  </span>
                  <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ color: 'var(--text-primary, #171717)', fontWeight: 500 }}>
                      ¥{Number(o.amount || 0).toFixed(2)}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '2px 8px',
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 600,
                        lineHeight: 1.4,
                        color: o.fulfill ? 'var(--success)' : 'var(--warning)',
                        background: o.fulfill ? 'rgba(52, 211, 153, 0.12)' : 'rgba(251, 191, 36, 0.12)',
                        border: '1px solid ' + (o.fulfill ? 'rgba(52, 211, 153, 0.28)' : 'rgba(251, 191, 36, 0.28)'),
                      }}
                    >
                      {o.fulfill ? i18nText('已完成') : i18nText('待处理')}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
