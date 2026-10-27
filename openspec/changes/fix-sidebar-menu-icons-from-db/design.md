# Design: 结合数据库信息修复侧边栏菜单图标

## 架构决策

### 1. 数据来源：以 DB 实际取值为唯一准绳

开发期直连生产 PostgreSQL（只读 `SELECT`，凭据来自 apigate `conf/app.conf`）盘点 `tb_menus` 全量 83 条记录，得到图标字段的真实分布：

| 形态 | 条数 | 取值 | 当前解析结果 |
|------|------|------|--------------|
| FA 驼峰名 | 20 | `faKey`/`faTable`/`faSms`/`faEnvelope`/`faUsers`/`faList`/`faUser`/`faNetworkWired`/`faWarehouse`/`faCloud`/`faSuitcase`/`faCommentAlt`/`faComment`/`faBell`/`faAsterisk`/`faPaw`/`faShare`/`faFileAlt`/`faBox`/`faRocket` | 全部命中 map ✓ |
| FA 连字符名 | 2 | `fa-paint-brush`/`fa-cogs` | `toPascal` 归一化后命中 ✓ |
| FA4 轮廓变体 | 1 | `fa-file-excel-o`（报表管理） | **未命中 → HelpCircle ✗** |
| 空值 | ~55 | `''` | 中文名启发式：32 条命中 ✓，**22 条落空 → HelpCircle ✗** |

连字符名（`fa-paint-brush`、`fa-cogs`）与 DB 中大部分驼峰名混存，说明历史 Seed 数据没有统一约定——解析器必须同时容忍两种形态及其变体，这正是 `toPascal` 归一化存在的原因；本次将其补全到轮廓变体。

### 2. 解析链（`resolveMenuIcon`，优先级从高到低）

```
menu.icon 非空
  ├─ map[icon] 精确命中 ────────────────────→ lucide 组件
  ├─ map[toPascal(icon)] 归一化命中 ─────────→ lucide 组件
  │    （toPascal 增强：丢弃结尾 -o 段，fa-file-excel-o → faFileExcel）
  └─ 未命中 → 继续
menu.icon 为空 / 占位（fa-cube/fa-cubes/fa/77）
  ├─ 中文名启发式（既有 21 条 + 新增 19 条，有序短路）
  ├─ menu.code 兜底提示（小写包含判断）
  └─ HelpCircle（最终兜底，维持现状）
```

**关键顺序决策**：

- 「订阅」插入在「用户」之前：`用户订阅`（id=92）应得 Bell（订阅语义）而非 Users；全库仅 id=91/92 含「订阅」，无冲突。
- 「计划」在「任务」之前：`计划任务`（id=25）应得 Clock（定时语义）而非 ListTodo。
- 「采集」保持先于「模型」：`采集模型`（id=90）继续得 Bug，与采集家族一致。
- 「工作流」保持先于「节点」：`工作流节点`（id=48）继续得 Workflow。
- 「邮件」保持先于「域名」：`邮件域名`（id=61）继续得 Send。
- 「记录」保持先于「发信」：`发信记录`（id=55）继续得 List。
- 新增规则全部追加在既有链尾（除上述两个提前点），**既有 60 个菜单的解析结果逐条锁定不变**。

### 3. 22 个问号菜单的目标图标映射（全量清单）

| id | 菜单名 | code | 命中规则 | 目标图标 |
|----|--------|------|----------|----------|
| 44 | 内网穿透 | inp | 内网/穿透 | Network |
| 52 | 域名管理 | inpDomain | 域名 | Globe |
| 53 | 端口转换 | inpPortConvert | 端口 | Plug |
| 54 | 客户端列表 | inpClientList | 客户端 | Monitor |
| 24 | 终端管理 | clients | 终端 | Monitor |
| 59 | 在线发信 | smsSenter | 发信 | Send |
| 62 | 发件帐户 | emailAccount | 帐户 | User |
| 64 | 任务管理 | schedulerTask | 任务 | ListTodo |
| 65 | 任务分组 | schedulerGroup | 任务 | ListTodo |
| 66 | 执行器 | schedulerExecute | 执行 | Cpu |
| 25 | 计划任务 | scheduler | 计划 | Clock |
| 73 | 节点管理 | eiamEndpoint | 节点 | Share2 |
| 75 | 权限组 | eiamGroup | 权限 | Shield |
| 91 | 订阅场景 | crawler-subscribe-sense | 订阅 | Bell |
| 93 | 模型字典 | crawler-model-dict | 字典 | Book |
| 95 | 文件生成 | file-generate | 生成 | FilePlus2 |
| 96 | 文件生成任务 | file-generate-task | 生成 | FilePlus2 |
| 97 | 文件生成数据 | file-generate-record | 生成 | FilePlus2 |
| 27 | 服务列表 | logissystem | 服务 | Server |
| 33 | 数据库同步 | dataSync | 同步 | RefreshCw |
| 35 | 小程序 | miniprogram | 小程序 | Smartphone |
| 36 | 公众号 | mp | 公众号 | MessageSquare |
| 45 | EIAM | EIAM | eiam | Key |
| 99 | 报表管理 | report-management | fa-file-excel-o → map 补全 | FileSpreadsheet |

### 4. code 兜底提示（防未来新菜单再落问号）

名称启发式之后、HelpCircle 之前，按 `menu.code` 小写包含判断（仅兜底，不覆盖名称命中）：

```
inp→Network  scheduler→Clock  sms→MessageSquare  ses|email→Send
eiam→Key  crawler→Bug  file→File  generate→FilePlus2
subscribe→Bell  model→Box  client→Monitor  miniprogram|mp|wxa→Smartphone
sync→RefreshCw  logis|service→Server  report→FileSpreadsheet  task→ListTodo
```

### 5. 登出保护计数清理

`Layout.js` 登出 onClick 中补 `clearSsoRedirectGuard()`（`request.js:367` 已导出，SSO.js 已在用）。理由：登出只删 `appToken`/`currentTenantId`，`sso_redirect_guard` 的 30 秒窗口计数会残留；若用户在登出前经历过跳转抖动，重登后 reload 的首次请求可能直接撞上 ≥5 次阈值，误弹「登录跳转异常（短时间内多次跳转）」提示并停止自动跳转。登出即清零，使用户下次登录从干净计数开始。

## 数据流

```
后端 /system/user/menu/list（tb_menus）
  │  { id, name, code, router, icon, top, redirect_url, group }
  ▼
Layout.getUserMenu → state.menuList
  ▼
buildGroupedMenuItems → resolveMenuIcon(item)   ← 本次修改点
  │  icon 字段 → map/toPascal → 中文名 → code → HelpCircle
  ▼
<FontAwesomeIcon icon={组件}/>（icons.js 兼容层 → lucide 组件）
  ▼
侧栏 Menu items 渲染（label 标题 + icon 图标）
```

## 关键代码变更

### icons.js — map 追加

```javascript
// FA4 outline 变体：DB 实际取值 fa-file-excel-o
faFileExcel: L.FileSpreadsheet,
faFileExcelO: L.FileSpreadsheet,   // ← 新增（toPascal 归一化目标）
```

### icons.js — toPascal 轮廓变体归一化

```javascript
const toPascal = (name) => {
  let plain = name
  if (plain.startsWith('fa-')) plain = plain.slice(3)
  else if (plain.startsWith('fa')) plain = plain.slice(2)
  const segs = plain.split('-')
  // FA4 outline 变体（-o 结尾）归一化：file-excel-o → FileExcel
  if (segs.length > 1 && segs[segs.length - 1] === 'o') segs.pop()
  return 'fa' + segs.map(seg => seg.charAt(0).toUpperCase() + seg.slice(1)).join('')
}
```

（同时保留 map 中的 `faFileExcelO` 双保险，二者命中其一即可。）

### icons.js — resolveMenuIcon 扩充（名称规则节选，按序）

```javascript
// ── 既有链（不变）：报表/记录/用户/授权/应用/工作流/短信/邮件/存储/
 //    调度/网络/爬虫/翻译/商城/订单/财务/企业/推送/备份/安全/仪表
+ // 「订阅」提前至「用户」之前：用户订阅 → Bell
+ if (name.includes('订阅') || name.includes('subscribe')) return L.Bell
  if (name.includes('用户') || ...) return L.Users
  ...
+ // ── 新增规则（追加在既有链尾）──
+ if (name.includes('内网') || name.includes('穿透')) return L.Network
+ if (name.includes('域名')) return L.Globe
+ if (name.includes('端口')) return L.Plug
+ if (name.includes('客户端') || name.includes('终端')) return L.Monitor
+ if (name.includes('发信')) return L.Send
+ if (name.includes('帐户') || name.includes('账号')) return L.User
+ if (name.includes('计划')) return L.Clock
+ if (name.includes('任务')) return L.ListTodo
+ if (name.includes('执行')) return L.Cpu
+ if (name.includes('节点')) return L.Share2
+ if (name.includes('权限')) return L.Shield
+ if (name.includes('字典')) return L.Book
+ if (name.includes('模型')) return L.Box
+ if (name.includes('生成')) return L.FilePlus2
+ if (name.includes('同步')) return L.RefreshCw
+ if (name.includes('服务')) return L.Server
+ if (name.includes('小程序')) return L.Smartphone
+ if (name.includes('公众号')) return L.MessageSquare
+ if (name.includes('eiam')) return L.Key
+ if (name.includes('文件') || name.includes('文档')) return L.File
+ // code 兜底（小写包含）
+ var code = (menu.code || '').toLowerCase()
+ if (code) { ...inp/scheduler/sms/ses/eiam/crawler/file/generate/subscribe/model/client/miniprogram/mp/sync/logis/report/task... }
  return L.HelpCircle
```

### Layout.js — 登出清理

```javascript
onClick: () => {
    localStorage.removeItem("appToken");
    localStorage.removeItem("currentTenantId");
+   clearSsoRedirectGuard();   // 清 30s 跳转保护计数，避免重登后误触循环保护
    Loading()
    setTimeout(function () {
        window.location.reload()
    }, 5000)
}
```

## 非目标

- 不改 `tb_menus` 数据（不在前端仓库/不直连写库）；DB 图标取值的长期治理（统一为连字符 FA 名或补全所有 icon）属后端 apigate 事项，另行提案。
- 不调整已能正确解析的 60 个菜单的图标（含「工作流日志→List」「翻译记录→List」等现状语义）。
- 不重构 `FontAwesomeIcon` 兼容层与 lucide 迁移架构（`3262a79` 成果）。
- 不处理 Header/侧栏标题/SSO 跳转（均已修复上线，用户强刷验证通过）。

## 6. SSO 回跳外部系统补带 code（前端兜底）

**问题链**：外部系统（ec.alaikis.com）引导用户至 graph 登录时带 `redirectUrl=https://ec.alaikis.com/sso`；graph 后端登录成功后回跳 `devhub.hottol.com/sso?code=xxx&redirectUrl=<外部>`；devhub 的 `SSO.js handleRedirect`（SSO.js:104-107）与 `request.js` 的 `/sso`+token 分支（request.js:172-181）兑换成功后直跳 `redirectUrl`，**未携带 code** → 外部系统收不到参数，登录无法完成。

**分层修复**：根因修复在 apigate（`GraphController.Sign/SignByCode` 识别绝对 URL 主机非门户自身时直跳 `redirectUrl?code=xxx`，不经 devhub 中间页，另开 hotfix change）；本 change 做前端兜底——任何仍经中间页的流量都不丢参数。

**实现**：`ssoConfig.js` 新增纯函数（可单测）：

```javascript
// 外部系统回跳补带 code：仅绝对 URL 处理；
// 相对路径（/Self/corp/info 等门户内部落地）保持现状，不经此函数。
export function appendSsoCode(url, code) {
  if (!url || !code) return url
  if (!/^https?:\/\//i.test(url)) return url
  var sep = url.indexOf('?') === -1 ? '?' : '&'
  return url + sep + 'code=' + encodeURIComponent(code)
}
```

接入两处：

```javascript
// SSO.js：state 增存 code，handleRedirect 出口统一过 appendSsoCode
this.setState({ ..., redirectUrl: redirectUrl, code: code })
handleRedirect = () => {
    const { redirectUrl, code } = this.state;
    window.location.href = appendSsoCode(redirectUrl, code);
};

// request.js：/sso + 已有 token 分支同样补带（拦截器与 countdown 竞争时的另一条出口）
var redirectUrl = new URLSearchParams(window.location.search).get('redirectUrl') || '/'
var ssoCode = new URLSearchParams(window.location.search).get('code')
window.location.href = appendSsoCode(redirectUrl, ssoCode)
```

**边界**：redirectUrl 为相对路径 → 原样返回（门户 SPA 流程不需要 code）；code 为空 → 原样返回；URL 已带 query → 用 `&` 连接。
