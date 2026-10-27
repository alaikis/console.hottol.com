---
impetus_change: fix-sidebar-menu-icons-from-db
role: technical-design
canonical_spec: openspec
---

# Design Doc: 结合数据库信息修复侧边栏菜单图标（fix-sidebar-menu-icons-from-db）

> 权威需求来源：`openspec/changes/fix-sidebar-menu-icons-from-db/`（proposal/design/tasks）。
> 本文档为 Impetus design 阶段的技术设计落档，基于已确认的 brainstorm 方案（见 `.impetus/handoff/brainstorm-summary.md`）。
> 日期：2026-10-27

## 1. 背景与数据基础

侧边栏菜单来自后端 `/system/user/menu/list`（PostgreSQL `tb_menus`）。开发期直连生产库只读盘点全部 83 条记录，图标字段分布：

| 形态 | 条数 | 取值 | 修复前解析 |
|------|------|------|-----------|
| FA 驼峰名 | 20 | faKey/faTable/faSms/faEnvelope/faUsers/faList/faUser/faNetworkWired/faWarehouse/faCloud/faSuitcase/faCommentAlt/faComment/faBell/faAsterisk/faPaw/faShare/faFileAlt/faBox/faRocket | 命中 ✓ |
| FA 连字符名 | 2 | fa-paint-brush/fa-cogs | toPascal 归一化后命中 ✓ |
| FA4 轮廓变体 | 1 | fa-file-excel-o（报表管理） | **HelpCircle ✗** |
| 空值 | ~55 | '' | 32 条名命中 ✓，**22 条落空 → HelpCircle ✗** |

标题不显示与 Header 三个点为旧构建缓存问题（d7ab89a/97fe4e4 已修复并部署，用户强刷验证通过），不在本设计范围。

## 2. 技术方案：解析链四层扩展（icons.js）

```
menu.icon 非空
  ├─ map[icon] 精确命中 ────────────────→ lucide 组件
  ├─ map[toPascal(icon)]（去结尾 -o 段）─→ lucide 组件
  └─ 未命中 → 进入名称解析
menu.icon 为空 / 占位（fa-cube/fa-cubes/fa/77）
  ├─ 中文名启发式（既有 21 条 + 新增 19 条，按序短路）
  ├─ menu.code 兜底提示（小写包含判断）
  └─ HelpCircle
```

### 2.1 显式映射与归一化

- map 增补 `faFileExcelO: L.FileSpreadsheet`
- `toPascal` 丢弃结尾 `-o` 段：`file-excel-o → FileExcel`（兼容 FA4 outline 命名族）

### 2.2 中文名启发式（新增规则，按序）

顺序约束（全库 83 条推演验证）：**订阅 < 用户**（用户订阅→Bell）、**计划 < 任务**（计划任务→Clock）、采集 < 模型、工作流 < 节点、邮件 < 域名、记录 < 发信、备份 < 文件、生成 < 文件。

| 规则 | 目标图标 | 覆盖菜单（DB id） |
|------|----------|-------------------|
| 内网/穿透 | Network | 44 内网穿透 |
| 域名 | Globe | 52 域名管理 |
| 端口 | Plug | 53 端口转换 |
| 客户端/终端 | Monitor | 54 客户端列表、24 终端管理 |
| 发信 | Send | 59 在线发信 |
| 帐户 | User | 62 发件帐户 |
| 计划 | Clock | 25 计划任务 |
| 任务 | ListTodo | 64 任务管理、65 任务分组 |
| 执行 | Cpu | 66 执行器 |
| 节点 | Share2 | 73 节点管理 |
| 权限 | Shield | 75 权限组 |
| 订阅 | Bell | 91 订阅场景、92 用户订阅 |
| 字典 | Book | 93 模型字典 |
| 模型 | Box | （采集模型仍归 Bug，采集优先） |
| 生成 | FilePlus2 | 95/96/97 文件生成* |
| 同步 | RefreshCw | 33 数据库同步 |
| 服务 | Server | 27 服务列表 |
| 小程序 | Smartphone | 35 小程序 |
| 公众号 | MessageSquare | 36 公众号 |
| eiam | Key | 45 EIAM |
| 文件/文档 | File | （文件生成已由「生成」优先命中） |

### 2.3 code 兜底（名称未命中时的小写包含判断）

`inp→Network、scheduler→Clock、sms→MessageSquare、ses|email→Send、eiam→Key、crawler→Bug、file→File、generate→FilePlus2、subscribe→Bell、model→Box、client→Monitor、miniprogram|mp|wxa→Smartphone、sync→RefreshCw、logis|service→Server、report→FileSpreadsheet、task→ListTodo`

## 3. SSO 回跳外部系统补带 code（前端兜底）

**背景**：apigate 已上线白名单直跳（`fix-sso-external-redirect-and-captcha-contrast`，白名单内外部系统登录后直跳 `redirectUrl?code=xxx`）；前端兜底保证任何仍经 devhub 中间页的流量不丢参数。

**实现**：`ssoConfig.js` 新增纯函数：

```javascript
export function appendSsoCode(url, code) {
  if (!url || !code) return url
  if (!/^https?:\/\//i.test(url)) return url
  var sep = url.indexOf('?') === -1 ? '?' : '&'
  return url + sep + 'code=' + encodeURIComponent(code)
}
```

**接入点**：
- `SSO.js`：state 增存 `code`；`handleRedirect` 出口 `window.location.href = appendSsoCode(redirectUrl, code)`
- `request.js`：`/sso`+token 分支（:172-181）从 URL 取 `code` 后同样过 `appendSsoCode`

**边界**：相对路径 → 原样（门户 SPA 流程不需要 code）；code 为空 → 原样；已带 query → `&` 连接。

## 4. 登出卫生

`Layout.js` 登出 onClick 补 `clearSsoRedirectGuard()`（`request.js:367` 已导出）：登出只删 token，30 秒窗口的跳转保护计数会残留，重登后 reload 的首次请求可能直接撞阈值误弹「登录跳转异常」。

## 5. 测试策略

| 测试 | 断言 |
|------|------|
| `icons.test.js` — 图标取值 | 24 个取值逐一解析到具体组件；`fa-file-excel-o` → FileSpreadsheet（不再 HelpCircle） |
| `icons.test.js` — 修复目标 | 22 个原问号菜单逐一断言 design §2.2 目标图标 |
| `icons.test.js` — 回归锁定 | 60 个既有菜单解析结果不变（工作流日志→List、翻译记录→List、采集模型→Bug、应用市场→Code 等现状语义） |
| `icons.test.js` — 边界 | icon 占位值（fa-cube/fa-cubes/fa/77/空）与 menu 为 null 行为不变 |
| `ssoConfig.test.js`（或并入既有文件） | appendSsoCode：绝对 URL 补 code / 相对路径原样 / 带 query 用 & / code 为空原样 |
| 构建 | `npm test` 全量 + `npm run build` |

## 6. 风险与回滚

- **行为变化面**：仅 23 个原问号图标的菜单；其余 60 个逐条锁定不变。
- **回滚**：icons.js/ssoConfig.js/SSO.js/request.js/Layout.js 均为增量改动，`git revert` 单 commit 即恢复。
- **无** API/DB/后端依赖；无新依赖引入（lucide-react 已在用）。

## 7. 非目标

- 不改 `tb_menus` 数据（DB 图标治理列 backlog，属 apigate 事项）。
- 不调整 60 个现状语义（含次优但可接受的 工作流日志→List、翻译记录→List）。
- 不重构 FontAwesomeIcon 兼容层与 lucide 迁移架构。
- 不处理 Header/标题/SSO 跳转（已修复上线）。
