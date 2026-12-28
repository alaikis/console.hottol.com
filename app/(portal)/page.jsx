'use client';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';

// / — 工作台首页（Linear 式 Bento 控制台）
// 复用现有数据源：system/user/current + system/user/menu/list + system/order/list
// + system/transaction/list + getDashboardOverview（配额/余额 Promise.allSettled 降级）
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import {
  RefreshCw,
  Search,
  Package,
  Clock,
  Wallet,
  TrendingUp,
  MessageSquare,
  Mail,
  HardDrive,
  Users,
  FileText,
  CreditCard,
  Network,
  KeyRound,
  Shield,
  Globe,
  Boxes,
  Activity,
  ChevronRight,
  Server,
  LayoutGrid,
  UserRound,
} from 'lucide-react';
import { useAuth, useTenant } from '@/lib/auth';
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

// 配额占用百分比（不限量返回 0；超过 100 截断为 100）
function quotaPercent(item) {
  if (!item || item.unlimited || !item.limit) return 0;
  var pct = Math.round((item.used / item.limit) * 100);
  return pct > 100 ? 100 : pct;
}

function formatDateTime(v) {
  if (!v) return '';
  var d = new Date(v);
  if (isNaN(d.getTime())) return String(v);
  return d.toLocaleString(undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}

// 服务图标映射（按名称/路由关键词）
function ServiceIcon({ name, href }) {
  var text = String(name || '') + ' ' + String(href || '');
  if (/短信|sms/i.test(text)) return <MessageSquare size={15} strokeWidth={1.75} />;
  if (/邮件|ses|email/i.test(text)) return <Mail size={15} strokeWidth={1.75} />;
  if (/存储|storage|bucket/i.test(text)) return <HardDrive size={15} strokeWidth={1.75} />;
  if (/用户|user|eiam|授权|开发者/i.test(text)) return <Users size={15} strokeWidth={1.75} />;
  if (/财务|账单|支付|invoice|bills|recharge|finance/i.test(text)) return <CreditCard size={15} strokeWidth={1.75} />;
  if (/工单|workorder|case/i.test(text)) return <FileText size={15} strokeWidth={1.75} />;
  if (/调度|计划任务|scheduler|calc/i.test(text)) return <Clock size={15} strokeWidth={1.75} />;
  if (/备份|backup/i.test(text)) return <Server size={15} strokeWidth={1.75} />;
  if (/报表|report|文档|files/i.test(text)) return <FileText size={15} strokeWidth={1.75} />;
  if (/网络|inp|network|穿透/i.test(text)) return <Network size={15} strokeWidth={1.75} />;
  if (/推送|push|channel|consumer/i.test(text)) return <MessageSquare size={15} strokeWidth={1.75} />;
  if (/管理|manage|租户|套餐|配额|system/i.test(text)) return <Shield size={15} strokeWidth={1.75} />;
  if (/应用|applications|grant/i.test(text)) return <KeyRound size={15} strokeWidth={1.75} />;
  if (/企业|corp/i.test(text)) return <Globe size={15} strokeWidth={1.75} />;
  return <Boxes size={15} strokeWidth={1.75} />;
}

function ResourceIcon({ resource }) {
  if (resource === 'sms') return <MessageSquare size={14} strokeWidth={1.75} />;
  if (resource === 'email') return <Mail size={14} strokeWidth={1.75} />;
  if (resource === 'storage') return <HardDrive size={14} strokeWidth={1.75} />;
  if (resource === 'api_call') return <Activity size={14} strokeWidth={1.75} />;
  return <Boxes size={14} strokeWidth={1.75} />;
}

export default function HomePage() { useI18nTick();
  var auth = useAuth();
  var tenantCtx = useTenant();
  var queryClient = useQueryClient();
  var [reload, setReload] = useState(0);
  var [serviceKeyword, setServiceKeyword] = useState('');
  var [now, setNow] = useState(null);

  useEffect(function () {
    setNow(new Date());
  }, []);

  // 当前用户（对齐 v1 getUserInfo → system/user/current）
  var userQuery = useQuery({
    queryKey: ['userCurrent'],
    queryFn: function () {
      return HttpPost('system/user/current', {});
    },
  });
  var user = (userQuery.data && userQuery.data.data) || {};
  var isSuper = !!(user && user.superUser);
  var userName = user.nickName || (auth && auth.claims && auth.claims.User) || i18nText('用户');
  var tenantId = (tenantCtx && tenantCtx.tenantId) || (auth && auth.currentTenantId) || '';
  var tenantLabel = tenantId ? i18nText('租户 #') + tenantId : i18nText('默认租户');

  var hour = now ? now.getHours() : null;
  var greeting = hour === null
    ? i18nText('欢迎回来')
    : hour < 6
      ? i18nText('夜深了')
      : hour < 12
        ? i18nText('早上好')
        : hour < 18
          ? i18nText('下午好')
          : i18nText('晚上好');
  var dateLabel = now
    ? now.toLocaleDateString(undefined, { month: 'long', day: 'numeric', weekday: 'short' })
    : '';

  // 用户菜单（与全局侧边栏共用查询）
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
  var ordersLoading = orderQuery.isLoading;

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
  var financeLoading = financeQuery.isLoading;

  // 近期订单（对齐 v1 getRecentOrders → system/order/list pageSize 10）
  var recentQuery = useQuery({
    queryKey: ['recentOrders'],
    queryFn: function () {
      return HttpPost('system/order/list', { pageNumber: 1, pageSize: 10 });
    },
  });
  var recentOrders = (recentQuery.data && recentQuery.data.data && recentQuery.data.data.data) || [];

  // 用量概览（仅 superUser）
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

  // 服务分组：复用菜单树拍平叶子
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

  // 本地搜索过滤服务
  var keyword = serviceKeyword.trim().toLowerCase();
  var filteredGroups = serviceGroups
    .map(function (group) {
      var groupName = i18nText(group.parent.name);
      var matchGroup = !keyword || String(groupName).toLowerCase().indexOf(keyword) >= 0 || String(group.parent.name || '').toLowerCase().indexOf(keyword) >= 0;
      var children = group.children.filter(function (child) {
        if (matchGroup) return true;
        var n = i18nText(child.name);
        return (
          String(n).toLowerCase().indexOf(keyword) >= 0 ||
          String(child.name || '').toLowerCase().indexOf(keyword) >= 0 ||
          String(child.router || '').toLowerCase().indexOf(keyword) >= 0
        );
      });
      return { parent: group.parent, children: children };
    })
    .filter(function (g) { return g.children.length > 0; });

  var refreshAll = function () {
    setReload(function (n) { return n + 1; });
    queryClient.invalidateQueries();
  };

  var statCards = [
    {
      key: 'orderTotal',
      label: i18nText('订单总数'),
      value: ordersLoading ? '—' : orderTotal,
      hint: i18nText('全部订单'),
      icon: Package,
      accent: 'var(--accent)',
    },
    {
      key: 'orderPending',
      label: i18nText('待处理订单'),
      value: ordersLoading ? '—' : orderPending,
      hint: i18nText('未完成'),
      icon: Clock,
      accent: 'var(--warning)',
    },
    {
      key: 'financeTotal',
      label: i18nText('累计交易金额'),
      value: financeLoading ? '—' : '¥' + financeTotalAmount.toFixed(2),
      hint: i18nText('全部交易流水'),
      icon: TrendingUp,
      accent: 'var(--success)',
    },
    {
      key: 'financePending',
      label: i18nText('待生效金额'),
      value: financeLoading ? '—' : '¥' + financePendingAmount.toFixed(2),
      hint: i18nText('未生效'),
      icon: Wallet,
      accent: 'var(--info)',
    },
  ];

  var quickLinks = [
    { key: 'profile', label: i18nText('个人信息'), desc: i18nText('企业与账号资料'), href: '/corp/info', icon: UserRound },
    { key: 'finance', label: i18nText('财务中心'), desc: i18nText('支付记录与消费'), href: '/user/finance/bills', icon: CreditCard },
    { key: 'workorder', label: i18nText('工单管理'), desc: i18nText('提交与跟踪问题'), href: '/case/workorder', icon: FileText },
    { key: 'invoice', label: i18nText('消费记录'), desc: i18nText('订单与发票'), href: '/user/finance/invoice', icon: Package },
  ];

  var recentTransactions = transactions.slice(0, 5);

  return (
    <div className="home-page">
      {/* Bento Hero */}
      <section className="home-hero">
        <div className="home-hero-main">
          <div className="home-hero-eyebrow">
            <span className="home-hero-pulse" />
            <span>{i18nText('工作台')}</span>
            {dateLabel ? <span className="home-hero-dot">·</span> : null}
            {dateLabel ? <span>{dateLabel}</span> : null}
          </div>
          <h1 className="home-hero-title">
            {greeting}{i18nText('，')}{userName}
          </h1>
          <div className="home-hero-meta">
            <span className={'home-role-badge' + (isSuper ? ' is-super' : '')}>
              {isSuper ? i18nText('超级管理员') : i18nText('成员')}
            </span>
            <span className="home-meta-chip">{tenantLabel}</span>
          </div>
        </div>
        <div className="home-hero-actions">
          <button type="button" className="home-action-btn" onClick={refreshAll}>
            <RefreshCw size={14} strokeWidth={1.75} />
            <span>{i18nText('刷新数据')}</span>
          </button>
          <Link href="#services" className="home-action-btn is-primary">
            <LayoutGrid size={14} strokeWidth={1.75} />
            <span>{i18nText('全部服务')}</span>
            <ChevronRight size={13} strokeWidth={1.75} />
          </Link>
        </div>
      </section>

      {/* KPI 指标 */}
      <section className="home-kpi-grid">
        {statCards.map(function (c) {
          var Icon = c.icon;
          return (
            <div key={c.key} className="home-kpi-card" style={{ '--kpi-accent': c.accent }}>
              <div className="home-kpi-icon">
                <Icon size={15} strokeWidth={1.75} />
              </div>
              <div className="home-kpi-label">{c.label}</div>
              <div className="home-kpi-value">{c.value}</div>
              <div className="home-kpi-hint">{c.hint}</div>
            </div>
          );
        })}
      </section>

      {/* 主体两栏：服务导航 + 侧栏面板 */}
      <div className="home-main-grid">
        <section className="home-panel home-services" id="services">
          <div className="home-panel-head">
            <div>
              <h2 className="home-panel-title">{i18nText('服务导航')}</h2>
              <div className="home-panel-sub">
                {i18nText('已接入服务')} · {serviceGroups.reduce(function (sum, g) { return sum + g.children.length; }, 0)}
              </div>
            </div>
            <div className="home-search">
              <Search size={14} strokeWidth={1.75} />
              <input
                type="text"
                value={serviceKeyword}
                onChange={function (e) { setServiceKeyword(e.target.value); }}
                placeholder={i18nText('搜索服务...')}
                aria-label={i18nText('搜索服务')}
              />
            </div>
          </div>

          {portalMenu.isLoading ? (
            <div className="home-state-center"><Spinner size="lg" /></div>
          ) : filteredGroups.length === 0 ? (
            <div className="home-empty">
              <Boxes size={20} strokeWidth={1.5} />
              <span>{i18nText('暂无可用服务')}</span>
            </div>
          ) : (
            <div className="home-service-groups">
              {filteredGroups.map(function (group) {
                return (
                  <div key={group.parent.id} className="home-service-group">
                    <div className="home-service-group-head">
                      <span>{i18nText(group.parent.name)}</span>
                      <span className="home-count">{group.children.length}</span>
                    </div>
                    <div className="home-service-grid">
                      {group.children.map(function (child) {
                        var href = child.redirect_url || child.router;
                        return (
                          <Link key={child.id} href={href} prefetch={false} className="home-service-card">
                            <span className="home-service-icon">
                              <ServiceIcon name={child.name} href={href} />
                            </span>
                            <span className="home-service-name">{i18nText(child.name)}</span>
                            <ChevronRight size={13} strokeWidth={1.75} className="home-service-arrow" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="home-side-col">
          {isSuper ? (
            <section className="home-panel home-usage">
              <div className="home-panel-head">
                <div>
                  <h2 className="home-panel-title">{i18nText('用量与余额')}</h2>
                  <div className="home-panel-sub">{i18nText('租户资源与账户余额')}</div>
                </div>
                <button type="button" className="home-icon-btn" onClick={refreshAll} aria-label={i18nText('刷新')} title={i18nText('刷新')}>
                  <RefreshCw size={14} strokeWidth={1.75} />
                </button>
              </div>

              {/* 余额 */}
              <div className="home-balance-box">
                <div className="home-kpi-label">{i18nText('当前余额（元）')}</div>
                {balanceState === 'loading' ? (
                  <div className="home-skeleton home-skeleton-lg" />
                ) : balanceState === 'fail' ? (
                  <Alert color="warning" variant="soft">
                    <span>
                      {i18nText('余额加载失败')}{' '}
                      <Button size="sm" variant="link" onPress={refreshAll}>{i18nText('重新加载')}</Button>
                    </span>
                  </Alert>
                ) : (
                  <div className="home-balance-row">
                    <span className="home-balance-value">¥{Number(balanceInfo.balance || 0).toFixed(2)}</span>
                    <Link href="/user/finance/recharge" className="home-link-inline">
                      {i18nText('去充值')} <ChevronRight size={12} strokeWidth={1.75} />
                    </Link>
                  </div>
                )}
              </div>

              {/* 配额 */}
              <div className="home-quota-section">
                <div className="home-section-label">{i18nText('资源配额')}</div>
                {quotaState === 'loading' ? (
                  <div className="home-quota-list">
                    <div className="home-skeleton home-skeleton-row" />
                    <div className="home-skeleton home-skeleton-row" />
                  </div>
                ) : quotaState === 'fail' ? (
                  <Alert color="warning" variant="soft">
                    <span>
                      {i18nText('配额加载失败')}{' '}
                      <Button size="sm" variant="link" onPress={refreshAll}>{i18nText('重新加载')}</Button>
                    </span>
                  </Alert>
                ) : quotaUsage.length === 0 ? (
                  <div className="home-empty is-compact">
                    <span>{i18nText('暂无配额数据')}</span>
                    <Link href="/manage/quota">
                      <Button size="sm" color="primary">{i18nText('去管理面配置配额')}</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="home-quota-list">
                    {quotaUsage.map(function (item) {
                      var meta = resourceMetaFor(item.resource);
                      var pct = quotaPercent(item);
                      var fill = item.unlimited ? 100 : pct;
                      var tone = item.unlimited ? 'is-unlimited' : pct >= 90 ? 'is-danger' : pct >= 70 ? 'is-warn' : '';
                      return (
                        <div key={item.resource} className="home-quota-item">
                          <div className="home-quota-head">
                            <span className="home-quota-name">
                              <ResourceIcon resource={item.resource} />
                              {meta.label}
                            </span>
                            <span className="home-quota-val">
                              {item.unlimited ? '∞' : pct + '%'}
                            </span>
                          </div>
                          <div className="home-quota-track">
                            <div className={'home-quota-fill ' + tone} style={{ width: fill + '%' }} />
                          </div>
                          <div className="home-quota-sub">
                            {item.unlimited ? i18nText('不限量') : i18nText('已用 ') + item.used + ' / ' + item.limit + ' ' + meta.unit}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          ) : (
            <section className="home-panel home-account">
              <div className="home-panel-head">
                <div>
                  <h2 className="home-panel-title">{i18nText('我的账户')}</h2>
                  <div className="home-panel-sub">{i18nText('账号与常用入口')}</div>
                </div>
              </div>
              <div className="home-account-card">
                <div className="home-avatar">
                  {String(userName || 'U').slice(0, 1).toUpperCase()}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="home-account-name">{userName}</div>
                  <div className="home-account-sub">
                    <span>{isSuper ? i18nText('超级管理员') : i18nText('成员')}</span>
                    <span>·</span>
                    <span>{tenantLabel}</span>
                  </div>
                </div>
              </div>
              <div className="home-quick-list">
                {quickLinks.map(function (q) {
                  var Icon = q.icon;
                  return (
                    <Link key={q.key} href={q.href} prefetch={false} className="home-quick-item">
                      <span className="home-quick-icon"><Icon size={15} strokeWidth={1.75} /></span>
                      <span style={{ minWidth: 0, flex: 1 }}>
                        <span className="home-quick-label">{q.label}</span>
                        <span className="home-quick-desc">{q.desc}</span>
                      </span>
                      <ChevronRight size={13} strokeWidth={1.75} className="home-service-arrow" />
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </aside>
      </div>

      {/* 底部两栏：近期订单 + 最近交易 */}
      <div className="home-bottom-grid">
        <section className="home-panel">
          <div className="home-panel-head">
            <div>
              <h2 className="home-panel-title">{i18nText('近期订单')}</h2>
              <div className="home-panel-sub">{i18nText('最近提交的订单与交付状态')}</div>
            </div>
            <Link href="/user/finance/invoice" prefetch={false} className="home-link-inline">
              {i18nText('查看全部')} <ChevronRight size={12} strokeWidth={1.75} />
            </Link>
          </div>

          {recentQuery.isLoading ? (
            <div className="home-state-center"><Spinner size="md" /></div>
          ) : recentQuery.isError ? (
            <Alert color="danger" variant="soft">
              {(recentQuery.error && recentQuery.error.message) || i18nText('加载失败，请重试')}
            </Alert>
          ) : recentOrders.length === 0 ? (
            <div className="home-empty">
              <Package size={20} strokeWidth={1.5} />
              <span>{i18nText('暂无订单')}</span>
            </div>
          ) : (
            <div className="home-order-list">
              {recentOrders.map(function (o, idx) {
                var oid = o.id || o.orderId || idx + 1;
                var name = o.product_name || o.name || i18nText('订单');
                var amount = Number(o.amount || 0);
                var time = o.create_at || o.createdAt || o.created_at;
                return (
                  <div key={o.id || idx} className="home-order-row">
                    <div className="home-order-main">
                      <span className="home-order-id">#{oid}</span>
                      <span className="home-order-name">{name}</span>
                      {time ? <span className="home-order-time">{formatDateTime(time)}</span> : null}
                    </div>
                    <div className="home-order-side">
                      <span className="home-order-amount">¥{amount.toFixed(2)}</span>
                      <span className={'home-status-pill ' + (o.fulfill ? 'is-success' : 'is-warning')}>
                        {o.fulfill ? i18nText('已完成') : i18nText('待处理')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="home-panel">
          <div className="home-panel-head">
            <div>
              <h2 className="home-panel-title">{i18nText('最近交易')}</h2>
              <div className="home-panel-sub">{i18nText('资金流水与结算状态')}</div>
            </div>
            <Link href="/user/finance/bills" prefetch={false} className="home-link-inline">
              {i18nText('查看全部')} <ChevronRight size={12} strokeWidth={1.75} />
            </Link>
          </div>

          {financeQuery.isLoading ? (
            <div className="home-state-center"><Spinner size="md" /></div>
          ) : financeQuery.isError ? (
            <Alert color="danger" variant="soft">
              {(financeQuery.error && financeQuery.error.message) || i18nText('加载失败，请重试')}
            </Alert>
          ) : recentTransactions.length === 0 ? (
            <div className="home-empty">
              <Wallet size={20} strokeWidth={1.5} />
              <span>{i18nText('暂无交易记录')}</span>
            </div>
          ) : (
            <div className="home-order-list">
              {recentTransactions.map(function (tr, idx) {
                var tid = tr.id || idx + 1;
                return (
                  <div key={tr.id || idx} className="home-order-row">
                    <div className="home-order-main">
                      <span className="home-order-id">#{tid}</span>
                      <span className="home-order-name">
                        {tr.order_id ? i18nText('订单 ') + tr.order_id : (tr.payment && tr.payment.name ? tr.payment.name : i18nText('交易流水'))}
                      </span>
                      {tr.create_at ? <span className="home-order-time">{formatDateTime(tr.create_at)}</span> : null}
                    </div>
                    <div className="home-order-side">
                      <span className="home-order-amount">
                        ¥{Math.abs(Number(tr.amount || 0)).toFixed(2)}
                      </span>
                      <span className={'home-status-pill ' + (tr.effected ? 'is-success' : 'is-warning')}>
                        {tr.effected ? i18nText('已结清') : i18nText('待支付')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
