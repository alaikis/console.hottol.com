'use client';

// / — 仪表盘 Home（'use client' + React Query + HeroUI）
// 对齐 v1 Home：用户信息 + 服务导航网格 + 订单统计 + 财务统计 + 近期订单 + 用量概览（配额/余额）
// API：system/user/current + system/user/menu/list + system/order/list + system/transaction/list
//      + getDashboardOverview（/quota/usage + /billing/balance，Promise.allSettled 降级）
import { useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@/lib/query';
import { Button, Card, ProgressCircle, Spinner, Alert } from '@heroui/react';
import { useAuth } from '@/lib/auth';
import apis from '@/lib/apis';
import HttpPost from '@/lib/request';
import { isKnownPortalHref } from '@/lib/portalNav';

// 资源中文元信息（对齐 v1 resourceMetaFor）
function resourceMetaFor(resource) {
  var map = {
    sms: { label: '短信', unit: '条' },
    email: { label: '邮件', unit: '封' },
    storage: { label: '存储', unit: 'MB' },
    api_call: { label: 'API 调用', unit: '次' },
  };
  return map[resource] || { label: resource, unit: '' };
}

// 配额占用百分比（不限量返回 0；超过 100 截断为 100，对齐 v1 quotaPercent）
function quotaPercent(item) {
  if (!item || item.unlimited || !item.limit) return 0;
  var pct = Math.round((item.used / item.limit) * 100);
  return pct > 100 ? 100 : pct;
}

export default function HomePage() {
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

  // 用户菜单（对齐 v1 getUserMenu → system/user/menu/list）
  var menuQuery = useQuery({
    queryKey: ['userMenus'],
    queryFn: function () {
      return HttpPost('system/user/menu/list', {});
    },
  });
  var menuList = (menuQuery.data && menuQuery.data.data) || [];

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

  // 服务分组（对齐 v1 renderServiceGroups：按 group 分组，未分组归「其他服务」）
  // 仅展示当前前端已实现的路由，过滤后端历史菜单（已删除/未迁移功能），避免死链与 404 prefetch
  var groups = function () {
    var parentMenus = menuList.filter(function (m) { return m.level === 1; });
    var level2Menus = menuList.filter(function (m) {
      if (m.level !== 2) return false;
      return isKnownPortalHref((m && (m.redirect_url || m.router)) || '');
    });
    var groupMap = {};
    parentMenus.forEach(function (p) { groupMap[p.id] = p; });
    var groupedServices = {};
    var ungrouped = [];
    level2Menus.forEach(function (child) {
      var gid = child.group || 0;
      if (gid && groupMap[gid]) {
        if (!groupedServices[gid]) groupedServices[gid] = { parent: groupMap[gid], children: [] };
        groupedServices[gid].children.push(child);
      } else {
        ungrouped.push(child);
      }
    });
    var result = Object.keys(groupedServices).map(function (k) { return groupedServices[k]; });
    if (ungrouped.length > 0) {
      result.push({ parent: { id: 0, name: '其他服务', icon: 'fa-cubes' }, children: ungrouped });
    }
    return result;
  };
  var serviceGroups = groups();

  var cardStyle = {
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--surface)',
  };

  // 统计卡片
  var statCards = [
    { key: 'orderTotal', label: '订单总数', value: orderTotal, sub: '全部' },
    { key: 'orderPending', label: '待处理订单', value: orderPending, sub: '未完成' },
    { key: 'orderCompleted', label: '已完成订单', value: orderCompleted, sub: '已完成' },
    { key: 'financeTotal', label: '累计交易金额', value: '¥' + financeTotalAmount.toFixed(2), sub: '全部' },
    { key: 'financePending', label: '待生效金额', value: '¥' + financePendingAmount.toFixed(2), sub: '未生效' },
  ];

  return (
    <div style={{ width: '100%' }}>
      {/* 欢迎区 */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em', margin: 0, color: 'var(--text-primary)' }}>
          工作台
        </h1>
        <div style={{ marginTop: 6, color: 'var(--text-tertiary)', fontSize: 13 }}>
          {user.nickName || (auth && auth.claims && auth.claims.User) || '用户'}
          {isSuper ? ' · 超级管理员' : ''}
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
            用量概览
          </h2>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {/* 余额 + 单价 */}
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 13, color: 'var(--text-secondary, #525252)', marginBottom: 6 }}>当前余额（元）</div>
              {balanceState === 'loading' ? (
                <div style={{ textAlign: 'center', padding: 20 }}><Spinner size="md" /></div>
              ) : balanceState === 'fail' ? (
                <Alert color="warning" variant="soft">余额加载失败</Alert>
              ) : (
                <>
                  <div style={{ fontSize: 30, fontWeight: 700, color: 'var(--text-primary, #171717)', lineHeight: 1.2 }}>
                    ¥{Number(balanceInfo.balance || 0).toFixed(2)}
                  </div>
                  <Link href="/user/finance/recharge" style={{ fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
                    去充值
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
                  <span>配额加载失败 <Button size="sm" variant="link" onPress={function () { setReload(function (n) { return n + 1; }); }}>重新加载</Button></span>
                </Alert>
              ) : quotaUsage.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 24, color: 'var(--text-tertiary, #737373)', fontSize: 13 }}>
                  暂无配额数据
                  <div style={{ marginTop: 12 }}>
                    <Link href="/manage/quota">
                      <Button size="sm" color="primary">去管理面配置配额</Button>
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
                          {item.unlimited ? '不限量' : '已用 ' + item.used + ' / ' + item.limit + ' ' + meta.unit}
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
          服务导航
        </h2>
        {menuQuery.isLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>
        ) : serviceGroups.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-tertiary, #737373)', fontSize: 14 }}>
            暂无可用服务
          </div>
        ) : (
          serviceGroups.map(function (group) {
            return (
              <div key={group.parent.id} style={{ marginBottom: 16 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', marginBottom: 8, paddingBottom: 6,
                  borderBottom: '1px solid var(--border, #e8e8e8)',
                }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary, #171717)' }}>{group.parent.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--text-tertiary, #737373)', marginLeft: 6 }}>
                    {group.children.length} 个服务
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
                          {child.name}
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
            近期订单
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
                      {o.fulfill ? '已完成' : '待处理'}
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
