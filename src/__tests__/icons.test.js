import { describe, test, expect } from 'vitest'
import { resolveMenuIcon } from '../utils/icons'
import * as L from 'lucide-react'

describe('resolveMenuIcon — FA4 轮廓变体（DB 实际取值 fa-file-excel-o）', () => {
  test('fa-file-excel-o 解析为 FileSpreadsheet（不再为 HelpCircle）', () => {
    expect(resolveMenuIcon({ name: '报表管理', code: 'report-management', icon: 'fa-file-excel-o' }))
      .toBe(L.FileSpreadsheet)
  })
  test('同族 outline 变体 fa-comment-o 归一到 faComment', () => {
    // name/code 取不含任何关键词的值，确保命中显式 map 而非名称链
    expect(resolveMenuIcon({ name: 'x', code: 'x', icon: 'fa-comment-o' })).toBe(L.MessageSquare)
  })
  test('非 outline 的 -o 结尾不受影响（fa-cogs 保持 Settings）', () => {
    expect(resolveMenuIcon({ name: '数据生成', code: 'report-data-generate', icon: 'fa-cogs' })).toBe(L.Settings)
  })
})

describe('resolveMenuIcon — 22 个原问号菜单修复目标', () => {
  // [id, name, code, 期望 lucide 组件] —— 来自 tb_menus 实测（2026-10-27）
  const FIXED_CASES = [
    [44, '内网穿透', 'inp', L.Network],
    [52, '域名管理', 'inpDomain', L.Globe],
    [53, '端口转换', 'inpPortConvert', L.Plug],
    [54, '客户端列表', 'inpClientList', L.Monitor],
    [24, '终端管理', 'clients', L.Monitor],
    [59, '在线发信', 'smsSenter', L.Send],
    [62, '发件帐户', 'emailAccount', L.User],
    [25, '计划任务', 'scheduler', L.Clock],
    [64, '任务管理', 'schedulerTask', L.ListTodo],
    [65, '任务分组', 'schedulerGroup', L.ListTodo],
    [66, '执行器', 'schedulerExecute', L.Cpu],
    [73, '节点管理', 'eiamEndpoint', L.Share2],
    [75, '权限组', 'eiamGroup', L.Shield],
    [91, '订阅场景', 'crawler-subscribe-sense', L.Bell],
    [92, '用户订阅', 'crawler-subscribes', L.Bell],
    [93, '模型字典', 'crawler-model-dict', L.Book],
    [95, '文件生成', 'file-generate', L.FilePlus2],
    [96, '文件生成任务', 'file-generate-task', L.FilePlus2],
    [97, '文件生成数据', 'file-generate-record', L.FilePlus2],
    [27, '服务列表', 'logissystem', L.Server],
    [33, '数据库同步', 'dataSync', L.RefreshCw],
    [35, '小程序', 'miniprogram', L.Smartphone],
    [36, '公众号', 'mp', L.MessageSquare],
    [45, 'EIAM', 'EIAM', L.Key],
  ]
  test.each(FIXED_CASES)('id=%i %s 解析为目标图标', (id, name, code, expected) => {
    expect(resolveMenuIcon({ id, name, code, icon: '' })).toBe(expected)
  })
})

describe('resolveMenuIcon — code 兜底（名称未命中时）', () => {
  const cases = [
    ['inp', '新菜单甲', L.Network],
    ['scheduler', '新菜单乙', L.Clock],
    ['sms', '新菜单丙', L.MessageSquare],
    ['eiam', '新菜单丁', L.Key],
    ['crawler', '新菜单戊', L.Bug],
    ['file-generate', '新菜单己', L.FilePlus2],
    ['subscribe', '新菜单庚', L.Bell],
    ['miniprogram', '新菜单辛', L.Smartphone],
    ['report', '新菜单壬', L.FileSpreadsheet],
  ]
  test.each(cases)('code=%s 命中兜底', (code, name, expected) => {
    expect(resolveMenuIcon({ name, code, icon: '' })).toBe(expected)
  })
  test('名称与 code 均未命中仍为 HelpCircle', () => {
    expect(resolveMenuIcon({ name: '完全陌生的菜单', code: 'zzz-unknown', icon: '' })).toBe(L.HelpCircle)
  })
})

describe('resolveMenuIcon — tb_menus 83 条全量回归锁定（2026-10-27 实测）', () => {
  // [id, name, code, icon, 期望 lucide 组件]
  // 覆盖：24 个图标取值菜单 + 59 个空图标既有解析语义 + 1 个定向改进（id=92 用户订阅 Users→Bell）
  const DB_SNAPSHOT = [
    // ── 图标取值菜单（24）──
    [1, '授权', 'grant', 'faKey', L.Key],
    [84, '大数据', 'bigdata', 'faTable', L.Table],
    [5, '短信通知', 'sms', 'faSms', L.MessageSquare],
    [6, '邮件通知', 'email', 'faEnvelope', L.Mail],
    [7, '授权分组', 'grantgroup', 'faUsers', L.Users],
    [8, '授权列表', 'grouplist', 'faList', L.List],
    [9, '用户管理', 'usermanage', 'faUser', L.User],
    [2, '用户', 'user', 'faUser', L.User],
    [10, '跨境专线', 'logistic', 'faNetworkWired', L.Network],
    [11, '云仓', 'fbb', 'faWarehouse', L.Warehouse],
    [14, '计算', 'calc', 'faCloud', L.Cloud],
    [46, '商业服务', 'busniess', 'faSuitcase', L.Briefcase],
    [76, '通信服务', 'comm', 'faCommentAlt', L.MessageSquare],
    [77, '消息推送', 'MsgPush', 'faComment', L.MessageSquare],
    [38, '公众号通知', 'mpm', 'faComment', L.MessageSquare],
    [79, '推送受众', 'consumer', 'faBell', L.Bell],
    [31, '人工智能', 'ai', 'faAsterisk', L.Asterisk],
    [34, '托管服务', 'deposit', 'faPaw', L.PawPrint],
    [43, '网络', 'network', 'faShare', L.Share2],
    [94, '文件文档', 'file-service', 'faFileAlt', L.FileText],
    [3, '存储服务', 'storage', 'faBox', L.Box],
    [4, '解决方案', 'suitcase', 'faRocket', L.Rocket],
    [100, '模板设计', 'report-template-design', 'fa-paint-brush', L.Paintbrush],
    [101, '数据生成', 'report-data-generate', 'fa-cogs', L.Settings],
    [99, '报表管理', 'report-management', 'fa-file-excel-o', L.FileSpreadsheet],
    // ── 空图标菜单（59 不变 + 1 定向改进 + 22 修复）──
    [42, '工作流引擎', 'workflow', '', L.Workflow],
    [44, '内网穿透', 'inp', '', L.Network],
    [47, '工作流管理', 'workflowAdmin', '', L.Workflow],
    [48, '工作流节点', 'workflowNode', '', L.Workflow],
    [49, '工作流表单', 'workflowForm', '', L.Workflow],
    [50, '工作流任务', 'workflowTask', '', L.Workflow],
    [51, '工作流日志', 'workflowLogs', '', L.List],
    [52, '域名管理', 'inpDomain', '', L.Globe],
    [53, '端口转换', 'inpPortConvert', '', L.Plug],
    [54, '客户端列表', 'inpClientList', '', L.Monitor],
    [55, '发信记录', 'smsRecord', '', L.List],
    [56, '短信应用', 'smsApplication', '', L.Code],
    [57, '短信签名', 'smsSign', '', L.Mail],
    [58, '短信模板', 'smsTemplate', '', L.FileSpreadsheet],
    [59, '在线发信', 'smsSenter', '', L.Send],
    [60, '发件记录', 'emailRecord', '', L.List],
    [61, '邮件域名', 'emailDmain', '', L.Send],
    [62, '发件帐户', 'emailAccount', '', L.User],
    [64, '任务管理', 'schedulerTask', '', L.ListTodo],
    [65, '任务分组', 'schedulerGroup', '', L.ListTodo],
    [66, '执行器', 'schedulerExecute', '', L.Cpu],
    [67, '翻译场景', 'translateScene', '', L.Languages],
    [68, '翻译记录', 'translateRecord', '', L.List],
    [69, '应用列表', 'saasApps', '', L.Code],
    [70, '应用采购', 'saasPortal', '', L.Code],
    [71, '存储桶', 'ofsBuckets', '', L.Database],
    [72, '存储节点', 'ofsEndpoint', '', L.Database],
    [73, '节点管理', 'eiamEndpoint', '', L.Share2],
    [74, '授权产品', 'eiamItem', '', L.Key],
    [75, '权限组', 'eiamGroup', '', L.Shield],
    [82, '数据库备份', 'dbBackup', '', L.Archive],
    [83, '文件备份', 'fileBackup', '', L.Archive],
    [85, '云采集', 'crawler', '', L.Bug],
    [86, '采集源', 'crawler-engine', '', L.Bug],
    [87, '历史记录', 'crawler-record', '', L.List],
    [88, '采集规则', 'crawler-ruler', '', L.Bug],
    [89, '采集对像', 'crawler-urls', '', L.Bug],
    [90, '采集模型', 'crawler-model', '', L.Bug],
    [91, '订阅场景', 'crawler-subscribe-sense', '', L.Bell],
    [92, '用户订阅', 'crawler-subscribes', '', L.Bell],
    [93, '模型字典', 'crawler-model-dict', '', L.Book],
    [95, '文件生成', 'file-generate', '', L.FilePlus2],
    [96, '文件生成任务', 'file-generate-task', '', L.FilePlus2],
    [97, '文件生成数据', 'file-generate-record', '', L.FilePlus2],
    [98, '采集目标', 'crawler-target', '', L.Bug],
    [23, '应用管理', 'apps', '', L.Code],
    [24, '终端管理', 'clients', '', L.Monitor],
    [25, '计划任务', 'scheduler', '', L.Clock],
    [26, '应用市场', 'miniprogram', '', L.Code],
    [27, '服务列表', 'logissystem', '', L.Server],
    [29, '开发者', 'developer', '', L.Code],
    [30, '微应用', 'miniapps', '', L.Code],
    [32, '智能翻译', 'corpusgroup', '', L.Languages],
    [33, '数据库同步', 'dataSync', '', L.RefreshCw],
    [35, '小程序', 'miniprogram', '', L.Smartphone],
    [36, '公众号', 'mp', '', L.MessageSquare],
    [39, '软件即应用', 'saas', '', L.Code],
    [40, '对像存储', 'ofs', '', L.Database],
    [45, 'EIAM', 'EIAM', '', L.Key],
    [78, '推送通道', 'pushChannel', '', L.Bell],
    [80, '发送记录', 'record', '', L.List],
    [81, '数据备份', 'backup', '', L.Archive],
  ]
  test.each(DB_SNAPSHOT)('id=%i %s 回归锁定', (id, name, code, icon, expected) => {
    expect(resolveMenuIcon({ id, name, code, icon })).toBe(expected)
  })
})

describe('resolveMenuIcon 边界', () => {
  test('icon 为占位值走名称解析', () => {
    expect(resolveMenuIcon({ name: '用户管理', code: 'x', icon: 'fa-cube' })).toBe(L.Users)
    expect(resolveMenuIcon({ name: '用户管理', code: 'x', icon: '77' })).toBe(L.Users)
    expect(resolveMenuIcon({ name: '用户管理', code: 'x', icon: '' })).toBe(L.Users)
  })
  test('menu 为 null 返回 HelpCircle', () => {
    expect(resolveMenuIcon(null)).toBe(L.HelpCircle)
  })
})