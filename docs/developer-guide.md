# 前端开发者指南（iam.hottol.com）

> 本指南面向在**前端仓库** `E:\workspace\web.hottol.com` 开发页面/功能的开发者。
> **API 端点与后端接入细节请以 apigate 仓库文档为准**：`E:\workspace\apigate.hottol.com\docs\api-reference.md`（端点清单）与 `docs\developer-guide.md`（认证/租户/管理面/消息/文件/商业化接入）。
> 本文件只保留前端专属约定，保持最小。

## 1. 环境

```bash
pnpm install          # 依赖（registry 指向 npmmirror）
pnpm dev              # 等价 npm run dev（Vite dev server，端口 3000）
pnpm build            # check-icons.mjs + vite build → build/
pnpm test             # vitest（src/__tests__/**/*.test.{js,jsx}）
```

环境变量（`.env.example`，仅 `VITE_*` 暴露）：

| 变量 | 生产默认 | 说明 |
|------|----------|------|
| `VITE_API_URL` | `https://api.hottol.com/iam` | 业务 API 基地址 |
| `VITE_GW_API_URL` | `https://api.hottol.com/op` | 网关 GW 面 |
| `VITE_SSO_URL` | `https://graph.hottol.com/sign` | 统一登录页 |
| `VITE_APP_ORIGIN` | `https://devhub.hottol.com` | CORS/来源（.env.production） |

开发代理：`vite.config.mjs server.proxy`（`/iam` → 127.0.0.1:6688，`/api` → api.hottol.com）。

## 2. 请求约定（src/utils/request.js）

| 方法 | 用途 | 说明 |
|------|------|------|
| `HttpPost(url, params)` | 普通业务面 | 自动拼 `VITE_API_URL`、注入 `Authorization: AppToken <token>` |
| `GWPost(url, params)` | 网关 GW 面 | 拼 `VITE_GW_API_URL` |
| `AdminPost(url, params)` | **管理面 /admin/*** | 自动组装 `{key, bizContent}` + HMAC 签名头（GetSigure）；凭据来自 `localStorage.hottol_admin_key / hottol_admin_secret` |
| `getSigure(biz, secret)` | 签名计算 | Web Crypto，与后端 Go 字节对齐（参考实现见 request.js） |

**请求拦截器自动注入**（新页面零成本接入）：

- `Authorization: AppToken <localStorage.appToken>`（**仅当请求未带 Authorization**，避免覆盖 AdminPost 的 HMAC 头）；
- `X-Tenant-Id: <localStorage.currentTenantId>`（缺省时从 JWT claims 取 `tenant_id` 优先、`merchant_id` 兜底）。
- 响应 `code === 900` → 自动跳转 SSO。

## 3. 新增页面流程

1. **确认后端端点存在**：对照 apigate `docs/api-reference.md`；不存在则先在 apigate 增补 controller/路由（前后端一对一）。
2. `src/utils/apis.js` 添加具名封装：`export const XxxList = (p) => HttpPost('xxx/list', p)`；管理面（/admin/*）需用 `AdminPost`。
3. 页面组件放 `src/pages/<域>/`（类组件 + 全量 `import * as UI from 'antd'` + `var that = this`）。
4. `src/routes/router.js` 注册路由；管理面菜单在 `src/utils/fixmenu.js` 的 Manage 区段登记（含 `endpoint` 字段）。
5. 复杂列表/搜索用 `GetTable`/`MakeSearch`，分页 loading 用 `this.state.tableData`/`tableLoad`。

## 4. 租户切换（多租户）

1. 登录后 `POST /tenant/list` 取归属租户（空 = 单租户用户，不显示切换）；
2. 切换：`POST /tenant/switch {tenantId}`，成功后写 `localStorage.currentTenantId`；
3. 初始/回跳时未写入，由拦截器从 JWT claims 兜底（`tenant_id` → `merchant_id`）。

## 5. 测试约定

- Vitest（非 Jest）：`src/__tests__/` 下 `*.test.{js,jsx}`；运行 `pnpm test`（`watch:false` 一次性执行）。
- `src/App.test.js` 为 CRA 遗留，已从 vitest include 排除，勿依赖。
- 后端联动：T5/T7 前后端改动跑 apigate 验收（`go test ./models/services/... -run TestAcceptance`）。

## 6. 向后兼容（全局规范）

**存量功能持续可用**：所有新功能是增量，不改存量 API 路径/请求体/响应信封/鉴权、不改存量 `var`/类组件/`HttpPost` 风格、不破坏新旧 token 与菜单消费方（详见根目录 `AGENTS.md §6.1`）。管理面新页面一律走 `AdminPost`，不要用 `HttpPost` 绕过签名。