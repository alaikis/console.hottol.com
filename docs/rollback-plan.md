# HOTTOL 前端回滚说明（2026-09 多租户 SaaS 平台升级）

- **仓库**：`E:\workspace\web.hottol.com`（React 19 + antd 5，CRA eject / Webpack 5）
- **配合**：后端回滚见 `E:\workspace\apigate.hottol.com\docs\rollback-plan.md`
- **目标**：升级窗口内前端异常时恢复旧版前端，与回滚后的后端版本匹配
- **最高优先级**：回滚前保留当前构建产物副本（`build/`），便于事后对比/恢复

---

## 1. 前端变更清单（T0.x–T7.2）

### 1.1 环境配置

| 文件 | 变更 | 任务 |
|------|------|------|
| `.env.production` | `VITE_SSO_URL`：`https://graph.hottol.com/sign` → `https://devhub.hottol.com/sso` | T6.6 |
| `.env.development` | 新增（`VITE_*` dev 指向 127.0.0.1:6688） | T0.1 |

> **旧值**：`VITE_SSO_URL=https://graph.hottol.com/sign`、`VITE_APP_ORIGIN=https://devhub.hottol.com`
> （`.env.production` 中其余键未变）。

### 1.2 核心逻辑

| 文件 | 变更 | 任务 |
|------|------|------|
| `src/utils/request.js` | 新增 `decodeJwtClaims`/`getClaimTenantId`/`getUploadProps`；请求拦截器注入 `X-Tenant-Id`（localStorage.currentTenantId，缺省从 JWT claims 兜底）；仅当未带 `Authorization` 时才补 `AppToken`；新增 `AdminPost` + `getSigure`（管理面 HMAC 签名，凭据 `hottol_admin_key`/`hottol_admin_secret`） | T6.3/T6.5/T7.2 |
| `src/utils/apis.js` | 新增 `getTenantList`/`switchTenant`/`getCurrentTenant`/`getDashboardOverview`；删除 crawler/saas 等 API 封装 | T0.5/T6.1/T6.5 |
| `src/utils/fixmenu.js` | 新增 `SERVICE_GROUP_DEFS`/`groupServiceMenus`（服务菜单业务域分组 T6.2）；`ADMIN_GROUP_DEFS`（管理区导航定义 T6.3） | T6.2/T6.3 |
| `src/layout/Layout.js` | Header 租户块 + 切换下拉（`renderTenantBlock`/`handleSwitchTenant`）；侧栏菜单按业务域分组；管理区入口（superUser 可见） | T6.2/T6.3/T6.5 |
| `src/pages/Home.js` | 工作台用量概览（配额用量 + 账户余额/单价） | T6.1 |
| `src/pages/SSO.js` | 登录成功后将 JWT claims 的租户标识落地到 localStorage.currentTenantId | T7.2 |
| `src/routes/router.js` | 删除 `/services/saas/*`、`/suitcase/*`、`/purchase/*`、`/Bigdata/crawler/*`、`/deposit/*` 路由；新增 `/manage/*`（管理区）、`/sso`、`/login`、`/no-permission`；`withRouteGuard` 为全部受保护路由包 `ProtectedRoute`（/manage/* 需 superUser） | T0.5/T6.3/T6.6 |

### 1.3 新增文件

- `src/components/ProtectedRoute.js`（路由守卫：登录态 + superUser + 权限码）
- `src/pages/NoPermission.js`（403 页）
- `src/pages/Manage/`：`ManagePlaceholder.js`（管理区占位页）、`SystemConfig.js`（系统配置真实页）

### 1.4 删除 / 修改页面（T0.5 清理 + UploadProps 改造）

**已删除**（`git status` 标记 D，构建不再包含）：
- `src/pages/Services/Bigdata/crawler/`（9 个 Crawler*.js）
- `src/pages/Services/Saas/`（Portal/Saas.js、SaasLayout.js、SaasServices.js、Deposit/Miniprogram.js、Product/4PL/Account.js、Product/Warehouse/Warehouse.js）
- `src/pages/Services/Marletplace/Marketplace.js`、`Minipram.js`
- `src/pages/Self/Order/ItemDetail.js`

**修改**（`UploadProps` → `getUploadProps()` 或改仅 `HttpPost` 导入；少量 API 路径/字段调整）：
- `AppsList.js`、`ClientList.js`、`Authorizes.js`、`Invs.js`、`Merchant.js`、`SESAccounts.js`、
  `SesDomains.js`、`SignGraph.js`、`Buckets.js`、`Endpoints.js`、`Orders.js`、`Recharge.js`、
  `Forms.js`、`Nodes.js`、`Workflow.js`

### 1.5 依赖

- `package.json` / `pnpm-lock.yaml` / `bun.lockb` **均无变更**。回滚无需处理依赖。

---

## 2. 回滚目标版本

前端当前工作区 = 未提交改动（`git status` 全部 M/D/??）。回滚 = 恢复 `master` 上次提交状态。

**注意**：旧前端与回滚后的旧后端必须配套使用——
- 旧前端（无 `X-Tenant-Id`、无 `/manage`、无守卫、全量菜单） ↔ 旧后端（无 TenantFilter/AdminPost 依赖）；
- **不得**新旧混用：新前端 + 旧后端（旧后端无 `/tenant/list`、`/tenant/switch`、`/admin/*` 等新端点会 404）；
  旧前端 + 新后端（新后端默认租户回退逻辑兼容旧前端，但管理区/租户切换功能不可用）。

---

## 3. 回滚步骤（可执行）

### 3.1 保留现场（可选，便于复盘）

```powershell
Copy-Item -Recurse build build_pre_upgrade   # 保留新构建产物
Copy-Item .env.production .env.production.new # 保留新环境配置
```

### 3.2 还原代码

```bash
cd E:\workspace\web.hottol.com
git checkout -- .                # 丢弃全部已跟踪文件改动（含 .env.production、Layout/Home/router 等）
git clean -fd -e .env -e .env.development -e .env.production   # 删除未跟踪文件（ProtectedRoute、Manage/、NoPermission 等）
git status                       # 确认仅剩 .env* 可选项
```

### 3.3 还原环境配置

```powershell
# 还原 .env.production 的 VITE_SSO_URL（git checkout 已还原；若手动覆盖需改回）：
#   VITE_SSO_URL=https://graph.hottol.com/sign
# .env.development 为本升级新增的未跟踪文件（git clean -e 已保留，仅含 127.0.0.1 dev 端点，无害）；
# 如不需要可手动删除，或按环境实际值覆盖
```

### 3.4 重新构建并部署

```bash
# 依赖无变更，无需 install（如 node_modules 异常再 npm ci / pnpm install）
npm run build        # 或 pnpm build（CRA eject：config/ + scripts/ 未改）
# 将 build/ 产物部署到静态服务器 / CDN，替换新构建
# 若静态资源带缓存，需清 CDN 缓存或换带版本号的资源路径
```

---

## 4. 回滚后验证清单

| # | 验证项 | 操作 | 预期 |
|---|--------|------|------|
| 1 | 构建 | `npm run build` | 成功，无报错 |
| 2 | 登录 | 打开站点 → SSO 登录 | 跳转 `graph.hottol.com/sign`（旧 SSO 地址），登录成功 |
| 3 | 菜单 | 登录后侧栏 | 显示全量旧菜单（无业务域分组、无「管理区」入口） |
| 4 | 租户切换 | Header | 无租户名称/切换下拉（旧 Layout 无该模块） |
| 5 | 请求头 | 浏览器 DevTools Network 查看任意请求 | 请求头**无** `X-Tenant-Id` |
| 6 | 旧页面 | 访问短信/邮件/工作流等既有页面 | 正常渲染（无 `/manage`、无 crawler 相关跳转） |
| 7 | 已删页面 | 访问 `/Bigdata/crawler/engine`、`/suitcase/4pl/list` | 404（旧路由不含这些路径，符合预期） |
| 8 | 守卫 | 访问 `/manage/package` | 404 或跳登录（旧前端无该路由） |
| 9 | 后端配套 | 登录后各业务接口 | code=200（与回滚后旧后端匹配） |

---

## 5. 注意事项

1. **前端/后端必须同代回滚**（见 §2 匹配关系），否则出现 404 / 接口失败。
2. 升级期间 localStorage 会残留 `currentTenantId`、`hottol_admin_key`、`hottol_admin_secret`：
   旧前端不读取，无副作用；如需彻底清理可让用户清 localStorage 或提供清理脚本。
3. 若回滚后又重新升级：`build/` 现场、`.env.production.new` 可复用；`currentTenantId` 会在重新登录时被重写。
4. 未提交：本次全部改动按要求未提交；本文档仅新增 `docs/rollback-plan.md`。
