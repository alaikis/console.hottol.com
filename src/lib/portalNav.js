// portalNav.js — 全局侧边导航配置、路由白名单与后端菜单树构建
// 后端菜单来源：system/user/menu/list（tb_menus）
// 层级关系：top = 父菜单 ID（0 为根），level 仅作深度参考；group 后端注入的展示分组名（v1 模块名 / v2 中心名）

export var PORTAL_NAV = [
  {
    key: 'overview',
    label: '概览',
    children: [{ key: 'home', label: '工作台', href: '/' }],
  },
  {
    key: 'comm',
    label: '通信中心',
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
      { key: 'push-channel', label: '推送通道', href: '/comm/msg-push/channel' },
      { key: 'push-consumer', label: '授权受众', href: '/comm/msg-push/consumer' },
      { key: 'push-record', label: '推送记录', href: '/comm/msg-push/record' },
    ],
  },
  {
    key: 'auth-center',
    label: '授权中心',
    children: [
      { key: 'developer-open', label: '开放平台', href: '/developer' },
      { key: 'grant-list', label: '授权集中管理', href: '/grant/list' },
      { key: 'grant-group', label: '授权分组', href: '/grant/group' },
      { key: 'app-list', label: '应用管理', href: '/applications/list' },
      { key: 'app-clients', label: '客户端管理', href: '/applications/clients' },
      { key: 'app-authorizes', label: '开发者管理', href: '/applications/authorizes' },
      { key: 'eiam-product', label: '企业 IAM 产品', href: '/user/eiam/product' },
      { key: 'eiam-group', label: '企业 IAM 组', href: '/user/eiam/group' },
      { key: 'eiam-endpoint', label: '企业 IAM 端点', href: '/user/eiam/endpoint' },
    ],
  },
  {
    key: 'file-gen',
    label: '文件生成中心',
    children: [
      { key: 'files-task', label: '文档生成任务', href: '/files/generate/task' },
      { key: 'report-template', label: '模板设计', href: '/report/template/list' },
      { key: 'report-record', label: '数据生成', href: '/report/record/list' },
    ],
  },
  {
    key: 'scheduler-center',
    label: '计划任务中心',
    children: [
      { key: 'scheduler-home', label: '计划任务', href: '/calc/scheduler/home' },
      { key: 'scheduler-registry', label: '执行客户端', href: '/calc/scheduler/registry' },
      { key: 'scheduler-group', label: '执行组', href: '/calc/scheduler/execute_group' },
      { key: 'backup-database', label: '数据库备份', href: '/calc/backup/database' },
    ],
  },
  {
    key: 'cloud',
    label: '云服务',
    children: [
      { key: 'storage-endpoint', label: '存储节点', href: '/devops/storage/endpoint' },
      { key: 'storage-buckets', label: '存储桶', href: '/devops/storage/buckets' },
    ],
  },
  {
    key: 'network',
    label: '网络与消息',
    children: [
      { key: 'inp-domain', label: '穿透域名', href: '/network/inp/domain' },
      { key: 'inp-port', label: '端口转发', href: '/network/inp/port' },
      { key: 'inp-client', label: '网络终端', href: '/network/inp/client' },
    ],
  },
  {
    key: 'manage',
    label: '平台管理',
    children: [
      { key: 'manage-home', label: '平台概览', href: '/manage' },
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
      { key: 'msg-template', label: '消息模板', href: '/manage/message/template' },
      { key: 'msg-channel', label: '通道管理', href: '/manage/message/channel' },
      { key: 'msg-webhook', label: 'Webhook 订阅', href: '/manage/message/webhook' },
      { key: 'msg-record', label: '发送记录', href: '/manage/message/record' },
    ],
  },
];

var KNOWN_HREFS = {};
var HREF_GROUP_LABELS = {};
PORTAL_NAV.forEach(function (group) {
  group.children.forEach(function (item) {
    KNOWN_HREFS[item.href] = true;
    HREF_GROUP_LABELS[item.href] = group.label;
  });
});
// 用户中心 5 项移至 Header 右上角后仍需可搜索/可达，保持白名单与 group label 稳定
// （HEADER_USER_GROUPS 在文件下方定义，用函数延迟注册，避免引用未声明变量）
function registerHeaderUserGroups() {
  HEADER_USER_GROUPS.forEach(function (group) {
    group.children.forEach(function (item) {
      KNOWN_HREFS[item.href] = true;
      HREF_GROUP_LABELS[item.href] = '用户中心';
    });
  });
}
// 动态路由（订单充值详情）前缀
var KNOWN_DYNAMIC_PREFIXES = ['/user/finance/recharge'];

// v1 后端 group 为模块 code；映射为界面分组名（保留旧值向后兼容）
var MODULE_GROUP_LABELS = {
  // 四大功能域中心（consolidate-four-domains）
  comm: '通信中心',
  message: '通信中心',
  messaging: '通信中心',
  sms: '通信中心',
  ses: '通信中心',
  push: '通信中心',
  'msg-push': '通信中心',
  auth: '授权中心',
  iam: '授权中心',
  grant: '授权中心',
  application: '授权中心',
  developer: '授权中心',
  eiam: '授权中心',
  file: '文件生成中心',
  files: '文件生成中心',
  report: '文件生成中心',
  generate: '文件生成中心',
  scheduler: '计划任务中心',
  calc: '计划任务中心',
  backup: '计划任务中心',
  plan: '计划任务中心',
  // 边缘组（v1 模块 code 兜底，避免新菜单落问号）
  storage: '云服务',
  filecloud: '云服务',
  inp: '网络与消息',
  network: '网络与消息',
  workflow: '工作流与运维',
  ai: 'AI 与翻译',
  translate: '翻译服务',
  others: '其他服务',
  other: '其他服务',
};

// 分组展示顺序（四大功能域中心置顶，边缘组与平台管理殿后）
export var GROUP_ORDER = [
  '通信中心',
  '授权中心',
  '文件生成中心',
  '计划任务中心',
  'IAM中心',
  '消息中心',
  '文件中心',
  '运营中心',
  'AI-BI中心',
  '授权与身份',
  '用户中心',
  '消息服务',
  '云服务',
  '文件与存储',
  '报表与统计',
  '计算与调度',
  '计算与报表',
  '工作流与运维',
  '网络与INP',
  '网络与消息',
  '授权与应用',
  'AI 与翻译',
  '翻译服务',
  '其他服务',
];

// 无 group 字段时的名称关键词兜底（对齐旧版 SERVICE_GROUP_DEFS）
var GROUP_KEYWORD_RULES = [
  { label: '通信中心', keywords: ['短信', '邮件', '通讯服务', '推送通道', '授权受众', '推送记录'] },
  { label: '授权中心', keywords: ['授权', '应用管理', '客户端管理', '开发者管理', '开放平台', 'eiam', 'IAM'] },
  { label: '文件生成中心', keywords: ['文档生成', '模板设计', '数据生成'] },
  { label: '计划任务中心', keywords: ['计划任务', '执行客户端', '执行组', '数据库备份'] },
  { label: '云服务', keywords: ['存储节点', '存储桶', '存储'] },
  { label: '网络与消息', keywords: ['穿透域名', '端口转发', '网络终端', '内网穿透', 'INP'] },
  { label: '翻译服务', keywords: ['翻译', '语料', '人工智能'] },
  { label: '工作流与运维', keywords: ['商业服务', '工作流', '流程', '运维', '同步'] },
];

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

function groupLabelFromName(name) {
  var text = String(name || '');
  for (var i = 0; i < GROUP_KEYWORD_RULES.length; i++) {
    var rule = GROUP_KEYWORD_RULES[i];
    for (var j = 0; j < rule.keywords.length; j++) {
      if (text.indexOf(rule.keywords[j]) !== -1) return rule.label;
    }
  }
  return '';
}

function resolveGroupLabel(m, byId) {
  // 1) 自身 group 字段（v2 中文中心名 / v1 模块 code）
  var raw = m && m.group;
  if (typeof raw === 'string' && raw.trim() && !/^\d+$/.test(raw.trim())) {
    var key = raw.trim();
    if (MODULE_GROUP_LABELS[key]) return MODULE_GROUP_LABELS[key];
    return key;
  }
  // 2) 父级链上的 group
  var cur = m;
  var guard = 0;
  while (cur && cur.top && byId[cur.top] && guard < 20) {
    cur = byId[cur.top];
    guard++;
    var pg = cur && cur.group;
    if (typeof pg === 'string' && pg.trim() && !/^\d+$/.test(pg.trim())) {
      var pkey = pg.trim();
      return MODULE_GROUP_LABELS[pkey] || pkey;
    }
  }
  // 3) 已实现路由对应的静态分组
  var href = normalizePortalHref((m && (m.redirect_url || m.router)) || '');
  if (href && HREF_GROUP_LABELS[href]) return HREF_GROUP_LABELS[href];
  // 4) 名称关键词兜底
  var kw = groupLabelFromName(m && m.name);
  if (kw) return kw;
  return '其他服务';
}

// 将后端菜单列表（tb_menus）按 top 构造成树，再按 group 展示分组：
// - 任意深度递归（top 指向父 id，0 为根）
// - 保留后端名称/排序/图标；`group` 仅用于展示分组，不参与父子关系
// - 仅保留已实现路由的叶子（isKnownPortalHref 白名单）；有子级的父节点即使无路由也保留
// - 若后端无任何可用节点，回退静态 PORTAL_NAV
export function buildPortalNavGroups(menuList) {
  var list = Array.isArray(menuList) ? menuList : [];
  if (list.length === 0) return PORTAL_NAV;

  var byId = {};
  var orderIndex = {};
  list.forEach(function (m, idx) {
    if (m && m.id != null) {
      byId[m.id] = m;
      orderIndex[m.id] = idx;
    }
  });

  var childrenMap = {};
  list.forEach(function (m) {
    if (!m || m.id == null) return;
    var pid = m.top;
    if (pid && Number(pid) !== 0 && String(pid) !== String(m.id) && byId[pid]) {
      if (!childrenMap[pid]) childrenMap[pid] = [];
      childrenMap[pid].push(m);
    }
  });

  var sortMenus = function (arr) {
    return arr.slice().sort(function (a, b) {
      var sa = Number(a && a.sort != null ? a.sort : 0);
      var sb = Number(b && b.sort != null ? b.sort : 0);
      if (sa !== sb) return sa - sb;
      return (orderIndex[a.id] || 0) - (orderIndex[b.id] || 0);
    });
  };

  var seenHref = { '/': true };
  var seenIds = {};

  var buildNode = function (m) {
    if (!m || m.id == null || seenIds[m.id]) return null;
    seenIds[m.id] = true;
    var childNodes = [];
    var rawKids = childrenMap[m.id] || [];
    sortMenus(rawKids).forEach(function (k) {
      var kn = buildNode(k);
      if (kn) childNodes.push(kn);
    });
    var href = normalizePortalHref(m.redirect_url || m.router || '');
    var validHref = '';
    if (href && href !== '/' && isKnownPortalHref(href) && !seenHref[href]) {
      validHref = href;
      seenHref[href] = true;
    }
    if (childNodes.length === 0 && !validHref) return null;
    var node = {
      key: 'm-' + m.id,
      label: m.name || validHref || '未命名',
      href: validHref,
      icon: m.icon || '',
    };
    if (childNodes.length) node.children = childNodes;
    return node;
  };

  var roots = list
    .filter(function (m) {
      if (!m || m.id == null) return false;
      return !m.top || Number(m.top) === 0 || !byId[m.top];
    })
    .slice()
    .sort(function (a, b) {
      var sa = Number(a.sort != null ? a.sort : 0);
      var sb = Number(b.sort != null ? b.sort : 0);
      if (sa !== sb) return sa - sb;
      return (orderIndex[a.id] || 0) - (orderIndex[b.id] || 0);
    });

  var groupMap = {};
  var groupSeenOrder = [];
  var anyNode = false;

  roots.forEach(function (r) {
    var node = buildNode(r);
    if (!node) return;
    anyNode = true;
    var label = resolveGroupLabel(r, byId);
    if (!groupMap[label]) {
      groupMap[label] = { key: 'grp-' + label, label: label, children: [] };
      groupSeenOrder.push(label);
    }
    groupMap[label].children.push(node);
  });

  if (!anyNode) return PORTAL_NAV;

  var orderedLabels = groupSeenOrder.slice().sort(function (a, b) {
    var ia = GROUP_ORDER.indexOf(a);
    var ib = GROUP_ORDER.indexOf(b);
    if (ia < 0) ia = 999;
    if (ib < 0) ib = 999;
    if (ia !== ib) return ia - ib;
    return groupSeenOrder.indexOf(a) - groupSeenOrder.indexOf(b);
  });

  var groups = [
    { key: 'overview', label: '概览', children: [{ key: 'home', label: '工作台', href: '/', children: [] }] },
  ];
  orderedLabels.forEach(function (label) {
    groups.push(groupMap[label]);
  });
  return groups;
}

// 右上角「用户中心」分组（财务/团队/个人），每项 { key, label, href }，组级 icon 为 lucide 组件名
// icon 字段在 PortalHeader 侧映射为实际 lucide 组件，避免 portalNav 引入 lucide 依赖
export var HEADER_USER_GROUPS = [
  {
    key: 'finance',
    label: '财务',
    icon: 'CreditCard',
    children: [
      { key: 'finance', label: '财务中心', href: '/user/finance/bills' },
    ],
  },
  {
    key: 'team',
    label: '团队',
    icon: 'Users',
    children: [
      { key: 'user-manage', label: '用户管理', href: '/user/manage' },
      { key: 'eiam', label: '授权管理', href: '/user/eiam/product' },
    ],
  },
  {
    key: 'personal',
    label: '个人',
    icon: 'Building2',
    children: [
      { key: 'corp', label: '企业信息', href: '/corp/info' },
      { key: 'workorder', label: '工单管理', href: '/case/workorder' },
    ],
  },
];
// 注册 HEADER_USER_GROUPS 的 5 个用户中心 href 进白名单（用户中心移至右上角后仍需可搜索/可达）
registerHeaderUserGroups();
// eiam 3 页（product/group/endpoint）由侧栏授权中心 + Header「团队→授权管理」双入口可达，
// group/endpoint 两个 href 不在 HEADER_USER_GROUPS（Header 只露出 product 入口），
// 需单独补注册进 KNOWN_HREFS，否则侧栏授权中心的 eiam group/endpoint 项会被白名单过滤
var KNOWN_EIAM_HREFS = ['/user/eiam/group', '/user/eiam/endpoint'];
KNOWN_EIAM_HREFS.forEach(function (href) {
  KNOWN_HREFS[href] = true;
  HREF_GROUP_LABELS[href] = '授权中心';
});

// 管理区菜单（旧版 ADMIN_GROUP_DEFS）：静态定义。门户已移除「管理区」Dropdown 入口，
// 超管改为纯 /manage URL 直访；本导出保留供 /manage 落地页与未来管理壳引用
export var ADMIN_NAV_GROUPS = [
  {
    key: 'org',
    label: '组织与成员',
    children: [
      { key: 'manage-home', label: '平台概览', href: '/manage' },
      { key: 'org-dept', label: '部门管理', href: '/manage/org/dept' },
      { key: 'org-member', label: '成员管理', href: '/manage/org/member' },
      { key: 'tenant', label: '租户管理', href: '/manage/tenant' },
    ],
  },
  {
    key: 'package',
    label: '套餐与用量',
    children: [
      { key: 'package', label: '套餐管理', href: '/manage/package' },
      { key: 'quota', label: '配额管理', href: '/manage/quota' },
      { key: 'usage', label: '用量查询', href: '/manage/usage' },
    ],
  },
  {
    key: 'finance',
    label: '费用中心',
    children: [
      { key: 'alert', label: '告警规则', href: '/manage/alert' },
      { key: 'billing', label: '计费管理', href: '/manage/billing' },
      { key: 'statement', label: '账单管理', href: '/manage/statement' },
    ],
  },
  {
    key: 'open',
    label: '开放平台',
    children: [
      { key: 'developer', label: '开发者应用', href: '/manage/developer' },
      { key: 'rbac', label: 'RBAC 权限', href: '/manage/rbac' },
    ],
  },
  {
    key: 'system',
    label: '系统设置',
    children: [
      { key: 'system-config', label: '系统配置', href: '/manage/system/config' },
      { key: 'system-audit', label: '审计日志', href: '/manage/system/audit' },
    ],
  },
  {
    key: 'message',
    label: '消息中心',
    children: [
      { key: 'msg-template', label: '消息模板', href: '/manage/message/template' },
      { key: 'msg-channel', label: '通道管理', href: '/manage/message/channel' },
      { key: 'msg-webhook', label: 'Webhook 订阅', href: '/manage/message/webhook' },
      { key: 'msg-record', label: '发送记录', href: '/manage/message/record' },
    ],
  },
];
