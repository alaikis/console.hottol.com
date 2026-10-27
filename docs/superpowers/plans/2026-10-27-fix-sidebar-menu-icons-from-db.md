# 修复侧边栏菜单图标（结合数据库信息）Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 基于 tb_menus 83 条实测数据修复侧边栏菜单图标解析（23 个问号图标），并为 SSO 回跳外部系统补带 code 兜底。

**Architecture:** `src/utils/icons.js` 解析链四层扩展（显式 map + toPascal 轮廓变体归一化 + 中文名启发式 + menu.code 兜底）；`src/utils/ssoConfig.js` 新增 `appendSsoCode` 纯函数并接入 `SSO.js`/`request.js` 两处回跳出口；`Layout.js` 登出补 `clearSsoRedirectGuard()`。纯增量，既有 60 个菜单解析结果逐条锁定不变。

**Tech Stack:** React 19 类组件、lucide-react（经 icons.js 的 FontAwesomeIcon 兼容层）、Vitest 2（`src/__tests__/`）。

## Global Constraints

- 编码风格：`import * as UI from 'antd'` 全量导入；类组件；`var that = this` 闭包；新增代码可用 `let/const` 但不重写存量 `var`；方法 PascalCase；中文注释。
- 向后兼容：既有 60 个菜单的图标解析结果**逐条不变**（含 工作流日志→List、翻译记录→List、采集模型→Bug、应用市场→Code 等现状语义）；不得修改/删除任何存量 API 与响应消费逻辑。
- 测试：Vitest，测试文件放 `src/__tests__/`；DB fixture 数据来自 2026-10-27 生产库只读盘点（见 design.md §1）。
- lucide 图标经 `icons.js` 的 `L` 引用（`import * as L from 'lucide-react'`），map 值为 lucide 组件。
- **提交策略（Impetus 覆盖）**：本计划不含 per-task git commit；全部 task 完成且实现 Review 窗口通过后，按 `impetus/reference/commit-convention.md` 执行一次最终 build 提交（issue_id 为 null 时改动保留在工作区由用户处理）。

---

### Task 1: `appendSsoCode` 工具函数（ssoConfig.js）

**Files:**
- Modify: `src/utils/ssoConfig.js`（现有 SSO_CONFIG 常量导出，追加函数）
- Test: `src/__tests__/ssoConfig.test.js`（新建）

**Interfaces:**
- Consumes: 无
- Produces: `appendSsoCode(url: string, code: string): string` —— 绝对 URL 补 `?code=`/`&code=`；相对路径或 code 为空原样返回

- [ ] **Step 1: 写失败测试**

```javascript
import { describe, test, expect } from 'vitest'
import { appendSsoCode } from '../utils/ssoConfig'

describe('appendSsoCode 外部系统回跳补带 code', () => {
  test('绝对 URL 无 query 时用 ? 连接', () => {
    expect(appendSsoCode('https://ec.alaikis.com/sso', 'abc123'))
      .toBe('https://ec.alaikis.com/sso?code=abc123')
  })
  test('绝对 URL 已带 query 时用 & 连接', () => {
    expect(appendSsoCode('https://ec.alaikis.com/sso?a=1', 'abc123'))
      .toBe('https://ec.alaikis.com/sso?a=1&code=abc123')
  })
  test('code 需要 URL 编码', () => {
    expect(appendSsoCode('https://ec.alaikis.com/sso', 'a b&c'))
      .toBe('https://ec.alaikis.com/sso?code=a%20b%26c')
  })
  test('相对路径原样返回（门户 SPA 流程不需要 code）', () => {
    expect(appendSsoCode('/Self/corp/info', 'abc123')).toBe('/Self/corp/info')
  })
  test('code 为空原样返回', () => {
    expect(appendSsoCode('https://ec.alaikis.com/sso', '')).toBe('https://ec.alaikis.com/sso')
    expect(appendSsoCode('https://ec.alaikis.com/sso', null)).toBe('https://ec.alaikis.com/sso')
  })
  test('url 为空原样返回', () => {
    expect(appendSsoCode('', 'abc123')).toBe('')
  })
  test('http 协议同样处理', () => {
    expect(appendSsoCode('http://localhost:3000/sso', 'x')).toBe('http://localhost:3000/sso?code=x')
  })
})
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run src/__tests__/ssoConfig.test.js`
Expected: FAIL（`appendSsoCode` 未定义/导入失败）

- [ ] **Step 3: 实现 `appendSsoCode`**

```javascript
// 外部系统回跳补带 code：仅绝对 URL 处理；
// 相对路径（/Self/corp/info 等门户内部落地）保持现状，不经此函数。
// 背景：devhub /sso 兑换成功后直跳 redirectUrl 曾丢失 code，
// 导致 ec.alaikis.com 等外部系统登录无法完成。
export function appendSsoCode(url, code) {
  if (!url || !code) return url
  if (!/^https?:\/\//i.test(url)) return url
  var sep = url.indexOf('?') === -1 ? '?' : '&'
  return url + sep + 'code=' + encodeURIComponent(code)
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npx vitest run src/__tests__/ssoConfig.test.js`
Expected: PASS（7 用例）

---

### Task 2: icons.js — map 补全 + toPascal 轮廓变体归一化

**Files:**
- Modify: `src/utils/icons.js`（map 增补条目；`toPascal` 增加去 `-o` 段逻辑）
- Test: `src/__tests__/icons.test.js`（新建，本任务只写轮廓变体相关用例）

**Interfaces:**
- Consumes: `resolveMenuIcon(menu)`（既有导出）
- Produces: `resolveMenuIcon({icon:'fa-file-excel-o'})` → `L.FileSpreadsheet`；`toPascal` 行为扩展（内部函数）

- [ ] **Step 1: 写失败测试**

```javascript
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run src/__tests__/icons.test.js`
Expected: FAIL（`fa-file-excel-o` 当前落到 HelpCircle）

- [ ] **Step 3: 实现 map 补全与 toPascal 归一化**

```javascript
// map 中 faFileExcel 条目旁增补：
faFileExcelO: L.FileSpreadsheet,

// toPascal 丢弃结尾 -o 段（FA4 outline 变体：file-excel-o → FileExcel）：
const toPascal = (name) => {
  let plain = name
  if (plain.startsWith('fa-')) plain = plain.slice(3)
  else if (plain.startsWith('fa')) plain = plain.slice(2)
  const segs = plain.split('-')
  if (segs.length > 1 && segs[segs.length - 1] === 'o') segs.pop()
  return 'fa' + segs.map(seg => seg.charAt(0).toUpperCase() + seg.slice(1)).join('')
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npx vitest run src/__tests__/icons.test.js`
Expected: PASS

---

### Task 3: icons.js — 中文名启发式扩充（22 个问号菜单）

**Files:**
- Modify: `src/utils/icons.js`（`resolveMenuIcon` 名称规则段）
- Test: `src/__tests__/icons.test.js`（追加 22 个 DB 菜单的目标图标断言）

**Interfaces:**
- Consumes: Task 2 的 map/toPascal
- Produces: 名称启发式覆盖 DB 中 22 个原问号菜单（design.md §2.2 映射表）

- [ ] **Step 1: 写失败测试（DB 全量 fixture 的目标图标部分）**

```javascript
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run src/__tests__/icons.test.js`
Expected: FAIL（22 个用例落到 HelpCircle）

- [ ] **Step 3: 实现名称规则扩充**

在既有链尾追加（「订阅」插入在「用户」判断之前）：

```javascript
// 「订阅」提前至「用户」之前：用户订阅（id=92）得 Bell 而非 Users
if (name.includes('订阅') || name.includes('subscribe')) return L.Bell
// …既有 用户/授权/应用/… 链保持不变…
// ── 新增规则（DB 实测菜单名驱动）──
if (name.includes('内网') || name.includes('穿透')) return L.Network
if (name.includes('域名')) return L.Globe
if (name.includes('端口')) return L.Plug
if (name.includes('客户端') || name.includes('终端')) return L.Monitor
if (name.includes('发信')) return L.Send
if (name.includes('帐户') || name.includes('账号')) return L.User
if (name.includes('计划')) return L.Clock
if (name.includes('任务')) return L.ListTodo
if (name.includes('执行')) return L.Cpu
if (name.includes('节点')) return L.Share2
if (name.includes('权限')) return L.Shield
if (name.includes('字典')) return L.Book
if (name.includes('模型')) return L.Box
if (name.includes('生成')) return L.FilePlus2
if (name.includes('同步')) return L.RefreshCw
if (name.includes('服务')) return L.Server
if (name.includes('小程序')) return L.Smartphone
if (name.includes('公众号')) return L.MessageSquare
if (name.includes('eiam')) return L.Key
if (name.includes('文件') || name.includes('文档')) return L.File
```

- [ ] **Step 4: 运行测试确认通过**

Run: `npx vitest run src/__tests__/icons.test.js`
Expected: PASS（23 个目标用例）

---

### Task 4: icons.js — menu.code 兜底提示

**Files:**
- Modify: `src/utils/icons.js`（`resolveMenuIcon` 末尾、HelpCircle 之前）
- Test: `src/__tests__/icons.test.js`（追加 code 兜底用例）

**Interfaces:**
- Consumes: Task 3 的名称链
- Produces: 名称未命中时按 `menu.code` 小写包含判断兜底

- [ ] **Step 1: 写失败测试**

```javascript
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
```

- [ ] **Step 2: 运行测试确认失败**

Run: `npx vitest run src/__tests__/icons.test.js`
Expected: FAIL（code 兜底未实现，落到 HelpCircle）

- [ ] **Step 3: 实现 code 兜底**

```javascript
// menu.code 兜底提示（名称未命中时；DB code 字段富含线索）
var code = (menu.code || '').toLowerCase()
if (code) {
  if (code.includes('inp')) return L.Network
  if (code.includes('scheduler')) return L.Clock
  if (code.includes('sms')) return L.MessageSquare
  if (code.includes('ses') || code.includes('email')) return L.Send
  if (code.includes('eiam')) return L.Key
  if (code.includes('crawler')) return L.Bug
  if (code.includes('generate')) return L.FilePlus2
  if (code.includes('subscribe')) return L.Bell
  if (code.includes('model')) return L.Box
  if (code.includes('client')) return L.Monitor
  if (code.includes('miniprogram') || code.includes('mp') || code.includes('wxa')) return L.Smartphone
  if (code.includes('sync')) return L.RefreshCw
  if (code.includes('logis') || code.includes('service')) return L.Server
  if (code.includes('report')) return L.FileSpreadsheet
  if (code.includes('task')) return L.ListTodo
  if (code.includes('file')) return L.File
}
return L.HelpCircle
```

（注意顺序：`generate` 先于 `task`（文件生成任务 id=96）、`report` 先于 `task`，与名称链语义一致。）

- [ ] **Step 4: 运行测试确认通过**

Run: `npx vitest run src/__tests__/icons.test.js`
Expected: PASS

---

### Task 5: icons.test.js — DB 83 条全量回归锁定

**Files:**
- Test: `src/__tests__/icons.test.js`（追加回归段）

**Interfaces:**
- Consumes: Task 2-4 的完整解析链
- Produces: 24 个图标取值菜单 + 60 个空图标既有菜单的逐条锁定（防未来回归）

- [ ] **Step 1: 写回归测试（DB 实测全量 fixture）**

```javascript
// [id, name, code, icon, 期望 lucide 组件] —— tb_menus 83 条实测快照（2026-10-27）
// 覆盖：24 个图标取值（含 fa-file-excel-o）+ 60 个空图标既有解析语义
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
  // ── 空图标菜单（既有语义锁定，60 条中的代表性全集）──
  [42, '工作流引擎', 'workflow', '', L.Workflow],
  [47, '工作流管理', 'workflowAdmin', '', L.Workflow],
  [48, '工作流节点', 'workflowNode', '', L.Workflow],
  [49, '工作流表单', 'workflowForm', '', L.Workflow],
  [50, '工作流任务', 'workflowTask', '', L.Workflow],
  [51, '工作流日志', 'workflowLogs', '', L.List],
  [55, '发信记录', 'smsRecord', '', L.List],
  [56, '短信应用', 'smsApplication', '', L.Mail],
  [57, '短信签名', 'smsSign', '', L.Mail],
  [58, '短信模板', 'smsTemplate', '', L.Mail],
  [60, '发件记录', 'emailRecord', '', L.List],
  [61, '邮件域名', 'emailDmain', '', L.Send],
  [67, '翻译场景', 'translateScene', '', L.Languages],
  [68, '翻译记录', 'translateRecord', '', L.List],
  [69, '应用列表', 'saasApps', '', L.Code],
  [70, '应用采购', 'saasPortal', '', L.Code],
  [71, '存储桶', 'ofsBuckets', '', L.Database],
  [72, '存储节点', 'ofsEndpoint', '', L.Database],
  [74, '授权产品', 'eiamItem', '', L.Key],
  [82, '数据库备份', 'dbBackup', '', L.Archive],
  [83, '文件备份', 'fileBackup', '', L.Archive],
  [85, '云采集', 'crawler', '', L.Bug],
  [86, '采集源', 'crawler-engine', '', L.Bug],
  [87, '历史记录', 'crawler-record', '', L.List],
  [88, '采集规则', 'crawler-ruler', '', L.Bug],
  [89, '采集对像', 'crawler-urls', '', L.Bug],
  [90, '采集模型', 'crawler-model', '', L.Bug],
  [98, '采集目标', 'crawler-target', '', L.Bug],
  [23, '应用管理', 'apps', '', L.Code],
  [26, '应用市场', 'miniprogram', '', L.Code],
  [29, '开发者', 'developer', '', L.Code],
  [30, '微应用', 'miniapps', '', L.Code],
  [32, '智能翻译', 'corpusgroup', '', L.Languages],
  [39, '软件即应用', 'saas', '', L.Code],
  [40, '对像存储', 'ofs', '', L.Database],
  [78, '推送通道', 'pushChannel', '', L.Bell],
  [80, '发送记录', 'record', '', L.List],
  [81, '数据备份', 'backup', '', L.Archive],
]
test.each(DB_SNAPSHOT)('id=%i %s 回归锁定', (id, name, code, icon, expected) => {
  expect(resolveMenuIcon({ id, name, code, icon })).toBe(expected)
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
```

- [ ] **Step 2: 运行测试确认通过**

Run: `npx vitest run src/__tests__/icons.test.js`
Expected: PASS（全部用例；若某条失败，说明 Task 3/4 的顺序假设需按 design.md §2.2 修正）

---

### Task 6: SSO.js + request.js 接入 appendSsoCode

**Files:**
- Modify: `src/pages/SSO.js`（state 增存 code；handleRedirect 出口）
- Modify: `src/utils/request.js`（/sso+token 分支 :172-181）

**Interfaces:**
- Consumes: Task 1 的 `appendSsoCode`
- Produces: 两处回跳出口对绝对 URL redirectUrl 补带 code

- [ ] **Step 1: SSO.js 改造**

```javascript
// 1) 导入（文件顶部既有 import 区）
import { appendSsoCode } from "../utils/ssoConfig";

// 2) handleExchange 成功分支：state 增存 code
this.setState({
    status: "success",
    msg: "登录成功，正在跳转...",
    redirectUrl: redirectUrl,
    code: code,          // ← 新增：供 handleRedirect 补带
});
this.redirectTimer = setTimeout(this.handleRedirect, 3000);

// 3) handleRedirect 出口
handleRedirect = () => {
    const { redirectUrl, code } = this.state;
    window.location.href = appendSsoCode(redirectUrl, code);
};
```

（无 code 分支：`window.location.replace(SSO_CONFIG.GRAPH_URL + ...)` 保持不变。）

- [ ] **Step 2: request.js /sso+token 分支改造**

```javascript
} else if (appToken && currPath==='/sso') {
    if (!ssoRedirected) {
        ssoRedirected = true;
        var ssoParams = new URLSearchParams(window.location.search);
        var redirectUrl = ssoParams.get('redirectUrl') || '/';
        var ssoCode = ssoParams.get('code');
        window.location.href = appendSsoCode(redirectUrl, ssoCode);
    }
    return config;
}
```

并将 `request.js` 第 2 行导入改为：`import { SSO_CONFIG, appendSsoCode } from './ssoConfig';`（该文件已从 ssoConfig 导入 SSO_CONFIG，直接扩展即可）。

- [ ] **Step 3: 验证**

Run: `npx vitest run src/__tests__/`（全量，确认无既有测试被破坏）
Expected: PASS

---

### Task 7: Layout.js 登出清理跳转保护计数

**Files:**
- Modify: `src/layout/Layout.js`（登出 onClick；import 区）

**Interfaces:**
- Consumes: `request.js` 已导出的 `clearSsoRedirectGuard`
- Produces: 登出即清 30s 跳转保护计数

- [ ] **Step 1: 实现**

```javascript
// import 区（既有 HttpPost 导入行）
import HttpPost, { clearSsoRedirectGuard } from "../utils/request";

// 登出 onClick（约 :472）
onClick: () => {
    localStorage.removeItem("appToken");
    localStorage.removeItem("currentTenantId");
    clearSsoRedirectGuard();   // 清 30s 跳转保护计数，避免退出→重登周期误触「登录跳转异常」
    Loading()
    setTimeout(function () {
        window.location.reload()
    }, 5000)
}
```

- [ ] **Step 2: 验证**

Run: `npx vitest run src/__tests__/`
Expected: PASS

---

### Task 8: 全量验证与人工核对

**Files:**
- 无源码改动（验证任务）

- [ ] **Step 1: 全量测试**

Run: `npm test`
Expected: 全部 PASS（fixmenu/Home/ProtectedRoute/request + 新增 icons/ssoConfig）

- [ ] **Step 2: 构建**

Run: `npm run build`
Expected: 构建成功，`build/` 产物更新

- [ ] **Step 3: 人工核对清单（dev 或预览环境）**

1. 侧栏展开：报表管理 → 表格图标（非问号）；内网穿透/域名管理/端口转换/客户端列表/终端管理/在线发信/发件帐户/计划任务/任务管理/任务分组/执行器/节点管理/权限组/订阅场景/用户订阅/模型字典/文件生成*/服务列表/数据库同步/小程序/公众号/EIAM 均为 design.md §2.2 目标图标
2. 侧栏折叠（初始态）：仅图标，标题隐藏——既有行为不变
3. 既有菜单（授权/IAM/工作流/采集家族/存储/翻译等）图标与修复前一致
4. 登出 → 登录页 → 重新登录 → 落地原页面，无「登录跳转异常」弹窗
5. 外部系统流程（如可构造）：`/sso?code=x&redirectUrl=https://ec.alaikis.com/sso` 经 devhub 中间页时，落地 URL 带 `code`（兜底生效）；apigate 白名单直跳已上线为主路径

---

## 最终 build 提交说明

全部 task 完成、`npm test` + `npm run build` 通过、实现 Review 窗口经用户确认后，按 `impetus/reference/commit-convention.md` 执行**一次** change 级 build 提交（本 issue_id 为 null，默认改动保留在工作区由用户处理；用户明确要求提交时再提交）。本计划不含 per-task commit。
