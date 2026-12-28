// portalNav.js — 全局侧边导航配置（SaaS 布局）与已实现路由白名单
// 用途：PortalSidebar 渲染全局菜单；Home 服务导航过滤后端历史菜单中未实现的路由，避免 404 prefetch
export var PORTAL_NAV = [
  {
    key: 'overview',
    label: '概览',
    children: [{ key: 'home', label: '工作台', href: '/' }],
  },
  {
    key: 'user',
    label: '用户中心',
    children: [
      { key: 'user-manage', label: '用户管理', href: '/user/manage' },
      { key: 'eiam', label: '授权管理', href: '/user/eiam/product' },
      { key: 'finance', label: '财务中心', href: '/user/finance/bills' },
      { key: 'workorder', label: '工单管理', href: '/case/workorder' },
      { key: 'corp', label: '企业信息', href: '/corp/info' },
    ],
  },
  {
    key: 'devops',
    label: '云服务',
    children: [
      { key: 'sms-home', label: '短信服务概览', href: '/devops/sms/home' },
      { key: 'sms-sign', label: '短信签名', href: '/devops/sms/sign' },
      { key: 'sms-template', label: '短信模板', href: '/devops/sms/template' },
      { key: 'sms-app', label: '短信应用', href: '/devops/sms/application' },
      { key: 'sms-send', label: '推送测试', href: '/devops/sms/send' },
      { key: 'sms-record', label: '发送记录', href: '/devops/sms/record' },
      { key: 'ses-domain', label: '邮件域名', href: '/devops/ses/domain' },
      { key: 'ses-account', label: '邮件账户', href: '/devops/ses/account' },
      { key: 'ses-records', label: '邮件记录', href: '/devops/ses/records' },
      { key: 'storage-endpoint', label: '存储节点', href: '/devops/storage/endpoint' },
      { key: 'storage-buckets', label: '存储桶', href: '/devops/storage/buckets' },
    ],
  },
  {
    key: 'calc',
    label: '计算与报表',
    children: [
      { key: 'scheduler-home', label: '计划任务', href: '/calc/scheduler/home' },
      { key: 'scheduler-registry', label: '执行客户端', href: '/calc/scheduler/registry' },
      { key: 'scheduler-group', label: '执行组', href: '/calc/scheduler/execute_group' },
      { key: 'backup-database', label: '数据库备份', href: '/calc/backup/database' },
      { key: 'report-template', label: '模板设计', href: '/report/template/list' },
      { key: 'report-record', label: '数据生成', href: '/report/record/list' },
      { key: 'files-task', label: '文档生成任务', href: '/files/generate/task' },
    ],
  },
  {
    key: 'grant',
    label: '授权与应用',
    children: [
      { key: 'grant-list', label: '授权集中管理', href: '/grant/list' },
      { key: 'grant-group', label: '授权分组', href: '/grant/group' },
      { key: 'app-list', label: '应用管理', href: '/applications/list' },
      { key: 'app-clients', label: '客户端管理', href: '/applications/clients' },
      { key: 'app-authorizes', label: '开发者管理', href: '/applications/authorizes' },
    ],
  },
  {
    key: 'network',
    label: '网络与消息',
    children: [
      { key: 'inp-domain', label: '穿透域名', href: '/network/inp/domain' },
      { key: 'inp-port', label: '端口转发', href: '/network/inp/port' },
      { key: 'inp-client', label: '网络终端', href: '/network/inp/client' },
      { key: 'push-channel', label: '推送通道', href: '/comm/msg-push/channel' },
      { key: 'push-consumer', label: '授权受众', href: '/comm/msg-push/consumer' },
      { key: 'push-record', label: '推送记录', href: '/comm/msg-push/record' },
    ],
  },
  {
    key: 'manage',
    label: '平台管理',
    children: [
      { key: 'org-dept', label: '部门管理', href: '/manage/org/dept' },
      { key: 'org-member', label: '成员管理', href: '/manage/org/member' },
      { key: 'tenant', label: '租户管理', href: '/manage/tenant' },
      { key: 'package', label: '套餐管理', href: '/manage/package' },
      { key: 'quota', label: '配额管理', href: '/manage/quota' },
      { key: 'usage', label: '用量查询', href: '/manage/usage' },
      { key: 'alert', label: '告警规则', href: '/manage/alert' },
      { key: 'billing', label: '计费管理', href: '/manage/billing' },
      { key: 'statement', label: '账单管理', href: '/manage/statement' },
      { key: 'developer', label: '开发者应用', href: '/manage/developer' },
      { key: 'rbac', label: 'RBAC 权限', href: '/manage/rbac' },
      { key: 'system-config', label: '系统配置', href: '/manage/system/config' },
      { key: 'system-audit', label: '审计日志', href: '/manage/system/audit' },
    ],
  },
];

var KNOWN_HREFS = {};
PORTAL_NAV.forEach(function (group) {
  group.children.forEach(function (item) {
    KNOWN_HREFS[item.href] = true;
  });
});
// 动态路由（订单充值详情）前缀
var KNOWN_DYNAMIC_PREFIXES = ['/user/finance/recharge'];

export function normalizePortalHref(href) {
  if (!href) return '';
  var h = String(href);
  var q = h.indexOf('?');
  if (q >= 0) h = h.slice(0, q);
  var hash = h.indexOf('#');
  if (hash >= 0) h = h.slice(0, hash);
  if (h.length > 1 && h.charAt(h.length - 1) === '/') h = h.slice(0, -1);
  return h;
}

export function isKnownPortalHref(href) {
  var h = normalizePortalHref(href);
  if (h === '/') return true;
  if (KNOWN_HREFS[h]) return true;
  return KNOWN_DYNAMIC_PREFIXES.some(function (p) {
    return h.indexOf(p + '/') === 0;
  });
}

// 将后端菜单列表（level 1 分组 + level 2 页面）转换为侧边栏分组：
// - 保留后端 group/name/router 字段与排序
// - 仅保留前端已实现路由（isKnownPortalHref 白名单）
// - 若后端未返回任何可用项，回退到静态 PORTAL_NAV
export function buildPortalNavGroups(menuList) {
  var list = Array.isArray(menuList) ? menuList : [];
  var parents = {};
  var parentOrder = [];
  list.forEach(function (m) {
    if (m && m.level === 1 && m.id != null) {
      parents[m.id] = m;
      parentOrder.push(m.id);
    }
  });

  var grouped = {};
  var ungrouped = [];
  var seenHref = { '/': true };
  var hasAny = false;
  list.forEach(function (m) {
    if (!m || m.level !== 2) return;
    var href = normalizePortalHref(m.redirect_url || m.router || '');
    if (!href || !isKnownPortalHref(href) || seenHref[href]) return;
    seenHref[href] = true;
    hasAny = true;
    var item = {
      key: m.id != null ? String(m.id) : href,
      label: m.name || href,
      href: href,
    };
    var gid = m.group || 0;
    if (gid && parents[gid]) {
      if (!grouped[gid]) {
        grouped[gid] = {
          key: String(gid),
          label: parents[gid].name || '服务',
          children: [],
        };
      }
      grouped[gid].children.push(item);
    } else {
      ungrouped.push(item);
    }
  });

  if (!hasAny) return PORTAL_NAV;

  var groups = [
    { key: 'overview', label: '概览', children: [{ key: 'home', label: '工作台', href: '/' }] },
  ];
  parentOrder.forEach(function (gid) {
    if (grouped[gid] && grouped[gid].children.length) groups.push(grouped[gid]);
  });
  if (ungrouped.length) {
    groups.push({ key: 'ungrouped', label: '其他服务', children: ungrouped });
  }
  return groups;
}
