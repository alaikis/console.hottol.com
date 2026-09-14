# HOTTOL 多租户公共服务平台升级 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将私有中台升级为多租户公共服务平台，实现五大中心架构（IAM、消息、文件、运维、AI&BI）和 SaaS 商业化闭环，配套控制台改版。

**Architecture:** 后端 Go/Beego 四层重构 (Controller→Service→Repository→Model) + 多租户中间件；前端 React 控制台重构（动态菜单、租户切换、权限路由守卫）。

**Tech Stack:** Go 1.24 / Beego v2 / PostgreSQL / Redis / AMQP; React 19 / antd 6 / react-router-dom 7 / axios.

**Change:** hottol-saas-platform-upgrade
**Design Doc:** docs/superpowers/specs/2026-09-10-hottol-saas-platform-upgrade-design.md
**Base Ref (frontend):** 3f86862bda8327a3b767f0aab6d2528c921ec49d
**Base Ref (backend):** 666d0248f85c8d89b79e128199eca058c2d0bf0d

## Global Constraints

- 后端 commit 格式: `<issue_type>#<issue_id> 描述`（中文描述）
- 前端新增注释跟随中文（业务注释）
- 所有 API 路径小写下划线，响应码 `code===200` 为成功
- 后端无 `migrations/` 工具，需手动维护 SQL 变更脚本
- 前端 axios 单例，无 Redux/Zustand，用 class 组件
- 后端 `repository/` 非真实 Repository 层，需新建 `models/repository/` 或拆分逻辑
- 认证中间件 `ApiFilter` 解析 `Authorization: AppToken <b64jwt>` 设置 `UID`
- OAuth2/OIDC 使用现有 `Developer`/`Clients` 模型扩展

---

## Phase 0: 基座清理

### Task 0.1: 配置外置

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\conf\app.conf`
- Create: `E:\workspace\apigate.hottol.com\conf\env.example`（环境变量模板）
- Modify: `E:\workspace\apigate.hottol.com\main.go`（读取环境变量覆盖）
- Modify: `E:\workspace\web.hottol.com\.env.development` / `.env.production`
- Modify: `E:\workspace\web.hottol.com\src\utils\request.js`

**Interfaces:**
- Consumes: `beego.AppConfig.String("jwtKey")`, `beego.AppConfig.String("dbpwd")` etc.
- Produces: `os.Getenv("JWT_KEY")`, `os.Getenv("DB_PASSWORD")` etc.

**Steps:**
- [ ] 在 `conf/app.conf` 中将明文密码替换为 `jwtKey = ${JWT_KEY}` 占位符
- [ ] 创建 `conf/env.example` 列出所有需外置的变量：`JWT_KEY`, `DB_USER`, `DB_PASSWORD`, `REDIS_PASSWORD`, `AMQP_URL`, `SSO_URL`
- [ ] 修改 `main.go` init 阶段优先读取环境变量：`jwtKey = getEnvOrDefault("JWT_KEY", "default")`
- [ ] 前端 `.env.development`: 添加 `VITE_SSO_URL=http://127.0.0.1:3000/sso`, `VITE_API_URL=http://127.0.0.1:6688/iam`
- [ ] 前端 `.env.production`: 添加 `VITE_SSO_URL=https://devhub.hottol.com/sso`, `VITE_API_URL=https://api.hottol.com/iam`
- [ ] 验证：`go build ./...` 无错误；`npm run build` 无错误

### Task 0.2: CORS 白名单配置

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\main.go`
- Modify: `E:\workspace\apigate.hottol.com\conf\app.conf`

**Interfaces:**
- Consumes: `beego.BConfig.CopyRequest`
- Produces: CORS filter with configurable allowOrigins

**Steps:**
- [ ] 在 `conf/app.conf` 添加 `corsAllowOrigins = https://devhub.hottol.com,https://iam.hottol.com`
- [ ] 在 `main.go` 的 filter 注册区添加 CORS 中间件：
  ```go
  beego.InsertFilter("*", beego.BeforeRouter, func(ctx *context.Context) {
      origin := ctx.Input.Header("Origin")
      allowed := strings.Split(beego.AppConfig.String("corsAllowOrigins"), ",")
      for _, a := range allowed {
          if strings.TrimSpace(a) == origin {
              ctx.Output.Header("Access-Control-Allow-Origin", origin)
              ctx.Output.Header("Access-Control-Allow-Credentials", "true")
              return
          }
      }
  })
  ```
- [ ] 验证：前端 dev server 可正常调用后端

### Task 0.3: 统一错误码字典

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\errors\codes.go`
- Modify: `E:\workspace\apigate.hottol.com\repository\utils\ApiResultUtils.go`
- Modify: 所有 controller 中直接使用 `code 900/500/406` 的位置

**Interfaces:**
- Consumes: 无
- Produces: `errors.CodeUnauthorized = 900`, `errors.CodeForbidden = 403`, `errors.CodeAppError = 406`, `errors.CodeInternalError = 500`

**Steps:**
- [ ] 创建 `models/errors/codes.go`：
  ```go
  package errors
  const (
      CodeUnauthorized  = 900
      CodeForbidden     = 403
      CodeAppError      = 406
      CodeInternalError = 500
  )
  ```
- [ ] 在 `ApiResultUtils.go` 的 `ApiError(msg)` 中使用 `errors.CodeAppError`
- [ ] 在 `ApiFilter.go` 的认证失败返回中使用 `errors.CodeUnauthorized`
- [ ] 全局 grep 替换硬编码数字（至少替换 controller 层）
- [ ] 验证：`go vet ./...`

### Task 0.4: 路由自动注册

**Files:**
- Create: `E:\workspace\apigate.hottol.com\routers\auto_register.go`
- Modify: `E:\workspace\apigate.hottol.com\routers\router.go`
- Modify: `E:\workspace\apigate.hottol.com\main.go`

**Interfaces:**
- Consumes: 现有 controller 结构
- Produces: 自动扫描 controllers 目录注册路由

**Steps:**
- [ ] 在 `routers/router.go` 保留手动注册入口，添加 `AutoRegisterControllers()` 函数
- [ ] `auto_register.go` 实现：反射扫描 `controllers/` 下包含 `Controller` 后缀的 struct，调用 `beego.Include`
- [ ] 保留现有的显式 `beego.Router` 调用（兼容性）
- [ ] 验证：`bee run` 启动无报错，路由 `/api/v1/...` 可访问

### Task 0.5: 前端模块清理

**Files:**
- Modify: `E:\workspace\web.hottol.com\src\routes\router.js`
- Remove: `E:\workspace\web.hottol.com\src\pages\Marletplace\`
- Remove: `E:\workspace\web.hottol.com\src\pages\Saas\Deposit\Miniprogram.js`
- Remove: `E:\workspace\web.hottol.com\src\pages\Bigdata\crawler\`
- Modify: `E:\workspace\web.hottol.com\src\pages\Home.js`（移除相关菜单引用）
- Modify: `E:\workspace\web.hottol.com\src\layout\Layout.js`

**Interfaces:**
- Consumes: 现有路由结构
- Produces: 移除 `/suitcase/*`, `/deposit/wxa`, `/Bigdata/*`, `/services/saas/*`, `/purchase/*` 路由

**Steps:**
- [ ] 在 `router.js` 中移除以下路由注册：`/suitcase/*`、`/deposit/wxa`、`/Bigdata/*`、`/services/saas/home`、`/services/saas/list`、`/purchase/*`
- [ ] 删除 `src/pages/Marletplace/` 目录
- [ ] 删除 `src/pages/Saas/Deposit/Miniprogram.js`
- [ ] 删除 `src/pages/Bigdata/crawler/` 目录
- [ ] 更新 `Home.js` 的快捷操作卡片，移除指向已删除模块的链接
- [ ] 验证：`npm run build` 无编译错误；前端启动无报错

---

## Phase 1: 四层分层 + 租户基座

### Task 1.1: 后端四层分层重构

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\repository\`（新 Repository 层）
- Create: `E:\workspace\apigate.hottol.com\models\service\`（新 Service 层）
- Modify: 所有 `controllers/` 文件（提取业务逻辑）
- Modify: 所有 `models/Base/*.go`（添加 Base 方法）

**Interfaces:**
- Repository: `QueryTable`, `Insert`, `Update`, `Delete`, `FindByPk`
- Service: 业务逻辑封装，调用 Repository
- Controller: 仅处理请求/响应，调用 Service

**Steps:**
- [ ] 创建 `models/repository/base.go`：定义 `BaseRepository` interface
- [ ] 实现 `UserRepository`, `MerchantRepository`, `MenuRepository` 等
- [ ] 重构 `IamController.go`：提取 `UserService`, `MerchantService`
- [ ] 重构 `SystemController.go`：提取 `MenuService`, `AuthService`
- [ ] 保持向后兼容：Controller 接口不变，仅内部重构
- [ ] 验证：`go build ./...`，现有 API 端点仍正常响应

### Task 1.2: 租户过滤中间件

**Files:**
- Create: `E:\workspace\apigate.hottol.com\repository\middleware\TenantFilter.go`
- Modify: `E:\workspace\apigate.hottol.com\main.go`（注册中间件）
- Modify: `E:\workspace\apigate.hottol.com\models\Base\User.go`（添加 TenantId 字段）

**Interfaces:**
- Consumes: `UID` from `ApiFilter`（`Ctx.Input.GetData("UID")`）
- Produces: 自动注入 `tenant_id` 到查询参数，拦截跨租户访问

**Steps:**
- [ ] `TenantFilter.go` 实现：从 JWT claim 读取 `tenant_id`，注入到 `Ctx.Input.Set("tenant_id", id)`
- [ ] 在 `main.go` 注册：`beego.InsertFilter("/*", beego.BeforeRouter, middleware2.TenantFilter, false)`
- [ ] 创建 tenant-aware 查询辅助函数：`AddTenantFilter(params map[string]string, tenantId string)`
- [ ] 验证：同一用户不同租户的请求返回不同数据

### Task 1.3: 租户表结构设计

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\Tenant.go`
- Create: `E:\workspace\apigate.hottol.com\migrations\001_create_tenants.sql`
- Modify: `E:\workspace\apigate.hottol.com\migrations\schema.sql`（新增租户相关表）

**Interfaces:**
- `tb_tenant`: Id, Name, Domain, Status, CreatedAt, UpdatedAt
- `tb_tenant_package`: Id, TenantId, PackageId, Status, StartDate, EndDate
- `tb_tenant_quota`: Id, TenantId, Resource, Limit, Used, UpdatedAt

**Steps:**
- [ ] 创建 `models/Base/Tenant.go`：
  ```go
  type Tenant struct {
      BaseModel
      Name string `orm:"size(100)"`
      Domain string `orm:"size(200);unique"``
      Status string `orm:"size(20);default:active"`
  }
  ```
- [ ] 创建 `TenantPackage`, `TenantQuota` 模型
- [ ] 编写 `migrations/001_create_tenants.sql`：
  ```sql
  CREATE TABLE tb_tenant (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      domain VARCHAR(200) UNIQUE,
      status VARCHAR(20) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  );
  ```
- [ ] 添加 `tb_tenant_package` 和 `tb_tenant_quota` 表定义
- [ ] 验证：`psql` 执行 SQL 无语法错误

### Task 1.4: 租户 CRUD API

**Files:**
- Create: `E:\workspace\apigate.hottol.com\controllers\base\TenantController.go`
- Modify: `E:\workspace\apigate.hottol.com\routers\commentsRouter.go`
- Modify: `E:\workspace\apigate.hottol.com\models\service\TenantService.go`

**Interfaces:**
- POST `/admin/tenant/list` → 租户列表（分页）
- POST `/admin/tenant/create` → 创建租户
- POST `/admin/tenant/update` → 更新租户
- POST `/admin/tenant/delete` → 删除租户
- POST `/admin/tenant/detail` → 租户详情

**Steps:**
- [ ] 创建 `TenantService.go`：封装 CRUD 逻辑，调用 `TenantRepository`
- [ ] 创建 `TenantController.go`：实现上述 API，继承 `AdminController`
- [ ] 添加路由注解：
  ```go
  // @router /tenant/list [post]
  // @router /tenant/create [post]
  // ...
  ```
- [ ] 重新生成 `commentsRouter.go`：`bee generate routers`
- [ ] 验证：`curl -X POST http://127.0.0.1:6688/admin/tenant/list` 返回结果

### Task 1.5: 组织架构 API

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\Department.go`
- Create: `E:\workspace\apigate.hottol.com\models\Base\Member.go`
- Create: `E:\workspace\apigate.hottol.com\controllers\base\OrganizationController.go`
- Modify: `E:\workspace\apigate.hottol.com\routers\commentsRouter.go`

**Interfaces:**
- POST `/admin/org/dept/list` → 部门树
- POST `/admin/org/dept/create` → 创建部门
- POST `/admin/org/member/list` → 成员列表
- POST `/admin/org/member/add` → 添加成员
- POST `/admin/org/member/move` → 移动成员到部门

**Steps:**
- [ ] 创建 `Department` 模型：Id, TenantId, Name, ParentId, Sort, Status
- [ ] 创建 `Member` 模型：Id, TenantId, DepartmentId, Role, Status
- [ ] 实现部门树查询（递归或 CTE）
- [ ] 实现成员管理 API
- [ ] 验证：部门树正确返回，成员移动生效

### Task 1.6: 试点接口验证

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\controllers\base\MerchantController.go`（SMS 相关）
- Modify: `E:\workspace\apigate.hottol.com\controllers\Biz\comm\MessageController.go`

**Interfaces:**
- 选取 `SMS 发送记录` 接口作为试点
- 改造前：按 `merchant` 参数过滤
- 改造后：中间件自动注入 `tenant_id`，无需显式传参

**Steps:**
- [ ] 修改 `SmsRecord` 查询：移除 `params["merchant"]` 手动注入
- [ ] 验证：租户过滤中间件正确工作，无需传 merchant
- [ ] 记录试点结果，作为后续改造模板

---

## Phase 2: 授权体系

### Task 2.1: OAuth2.0 授权端点

**Files:**
- Create: `E:\workspace\apigate.hottol.com\controllers\public\OAuth2Controller.go`
- Modify: `E:\workspace\apigate.hottol.com\models\Resources\Applications\Clients.go`
- Modify: `E:\workspace\apigate.hottol.com\routers\commentsRouter.go`

**Interfaces:**
- GET `/oauth2/authorize?client_id=&redirect_uri=&response_type=code`
- POST `/oauth2/token`（authorization_code / client_credentials / refresh_token / PKCE）
- 响应：`{access_token, token_type, expires_in, refresh_token, scope}`

**Steps:**
- [ ] 实现 `Authorize()` 方法：检查 client_id, redirect_uri，重定向到登录页
- [ ] 实现 `ExchangeToken()` 方法：生成 authorization_code
- [ ] 实现 `Token()` 方法：支持四种 grant type
- [ ] 在 `Clients` 模型添加 `ClientId`, `ClientSecret`, `RedirectUri` 字段
- [ ] 验证：通过 Postman 测试 authorization code flow

### Task 2.2: OIDC 协议支持

**Files:**
- Create: `E:\workspace\apigate.hottol.com\controllers\public\OIDCController.go`
- Create: `E:\workspace\apigate.hottol.com\models\Resources\Applications\JWKS.go`
- Modify: `E:\workspace\apigate.hottol.com\controllers\public\OAuth2Controller.go`

**Interfaces:**
- GET `/.well-known/openid-configuration`
- GET `/oauth2/jwks` → JWKS 端点
- GET `/oauth2/userinfo` → UserInfo 端点（Bearer token）

**Steps:**
- [ ] 实现 OIDC discovery document：返回 issuer, authorization_endpoint, token_endpoint, jwks_uri 等
- [ ] 生成 RSA keypair（首次启动时），存储到 `tb_jwks`
- [ ] 实现 `/oauth2/userinfo`：从 JWT claim 读取用户信息返回
- [ ] 验证：OpenID Connect Discovery 规范符合

### Task 2.3: 开发者应用管理

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\controllers\base\GrantController.go`
- Modify: `E:\workspace\apigate.hottol.com\models\System\Developer\Dev.go`

**Interfaces:**
- POST `/developer/app/list`
- POST `/developer/app/create` → 返回 AppId, AppSecret
- POST `/developer/app/rotate` → 密钥轮换（24小时宽限期）
- POST `/developer/app/rate_limit` → 设置/查询速率限制

**Steps:**
- [ ] 扩展 `Developer` 模型添加 `RateLimit`, `LastRotatedAt` 字段
- [ ] 实现应用列表和创建 API
- [ ] 实现密钥轮换：生成新 Secret，旧 Secret 24 小时内仍有效
- [ ] 实现速率限制：Redis 滑动窗口计数
- [ ] 验证：创建应用后返回 AppId/Secret，轮换后旧密钥仍可访问

### Task 2.4: RBAC 角色权限

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\Role.go`
- Create: `E:\workspace\apigate.hottol.com\models\Base\Permission.go`
- Create: `E:\workspace\apigate.hottol.com\controllers\base\RBACController.go`
- Modify: `E:\workspace\apigate.hottol.com\repository\middleware\AuthMiddleware.go`

**Interfaces:**
- POST `/rbac/role/list`
- POST `/rbac/role/create`
- POST `/rbac/role/assign` → 分配角色给用户
- POST `/rbac/permission/check` → 检查用户是否有权限

**Steps:**
- [ ] 创建 `Role`, `Permission`, `UserRole` 模型
- [ ] 实现角色 CRUD API
- [ ] 实现权限检查：`CheckPermission(uid, action)` → bool
- [ ] 在 `ApiFilter` 中缓存用户权限到 Redis（TTL 5min）
- [ ] 验证：不同角色用户访问不同 API

### Task 2.5: 操作审计

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\AuditLog.go`
- Create: `E:\workspace\apigate.hottol.com\controllers\base\AuditController.go`
- Modify: `E:\workspace\apigate.hottol.com\repository\middleware\AuditFilter.go`

**Interfaces:**
- POST `/audit/log/list` → 搜索审计日志
- 自动记录：login, permission_change, key_management, sensitive_operation

**Steps:**
- [ ] 创建 `AuditLog` 模型：Id, UserId, Action, Resource, Ip, UserAgent, CreatedAt
- [ ] 创建 `AuditFilter` 中间件，拦截敏感操作
- [ ] 实现审计日志查询 API（支持 date range, user, action 过滤）
- [ ] 在登录、密钥轮换、权限变更处触发审计记录
- [ ] 验证：敏感操作后审计日志正确生成

### Task 2.6: SSO 会话管理

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\controllers\base\GraphController.go`
- Modify: `E:\workspace\apigate.hottol.com\models\Base\UserCode.go`

**Interfaces:**
- 会话跨产品有效：JWT 中携带 `tenant_id`, `products` 列表
- POST `/graph/auth/session/terminate` → 终止所有会话

**Steps:**
- [ ] 扩展 JWT claim：添加 `tenant_id`, `products` 字段
- [ ] 实现会话终止：在 Redis 中记录失效会话列表
- [ ] 修改 `ApiFilter`：检查会话是否已终止
- [ ] 验证：终止会话后所有产品均登出

### Task 2.7: 旧接口兼容层

**Files:**
- Create: `E:\workspace\apigate.hottol.com\repository\middleware\CompatFilter.go`
- Modify: `E:\workspace\apigate.hottol.com\controllers\base\GraphController.go`

**Interfaces:**
- 旧接口使用 `merchant_id`，新接口使用 `tenant_id`
- 兼容层自动映射：`merchant_id` → `tenant_id`

**Steps:**
- [ ] 创建 `CompatFilter`：检测请求是否使用旧字段名
- [ ] 自动转换：`merchant_id` → `tenant_id`，反向兼容
- [ ] 在日志中标记旧接口调用
- [ ] 验证：旧前端仍可正常工作

---

## Phase 3: 消息体系

### Task 3.1: 统一发送接口抽象

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\service\MessageService.go`
- Create: `E:\workspace\apigate.hottol.com\repository\services\comm\UnifiedSender.go`
- Modify: `E:\workspace\apigate.hottol.com\controllers\Biz\comm\MessageController.go`

**Interfaces:**
- `Send(channel, template, receivers, payload)` → `{record_id, status}`
- channel: `sms`, `email`, `push`

**Steps:**
- [ ] 定义 `MessageSender` interface：`Send(ctx, req) error`
- [ ] 实现 `SmsSender`, `SesSender`, `PushSender` 适配器
- [ ] 统一入口 `UnifiedSender.Send()` 根据 channel 分发
- [ ] 验证：三种 channel 均可通过统一接口发送

### Task 3.2: 模板引擎

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\models\System\Self\MessageTemplate.go`
- Create: `E:\workspace\apigate.hottol.com\models\service\TemplateService.go`

**Interfaces:**
- POST `/message/template/list`
- POST `/message/template/create` → 版本化
- POST `/message/template/preview` → 渲染预览
- 模板变量注入：`{{variable}}` 语法

**Steps:**
- [ ] 扩展 `MessageTemplate` 模型添加 `Version`, `IsActive`, `Variables` 字段
- [ ] 实现模板 CRUD API
- [ ] 实现模板渲染引擎：`template.Parse()` + `Execute()`
- [ ] 验证：模板预览正确渲染变量

### Task 3.3: 通道管理

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\controllers\base\MerchantController.go`
- Modify: `E:\workspace\apigate.hottol.com\models\Service\Devtools\Sms.go`
- Modify: `E:\workspace\apigate.hottol.com\models\Service\Devtools\Ses.go`

**Interfaces:**
- POST `/message/channel/sms/configure`
- POST `/message/channel/ses/configure`
- POST `/message/channel/test` → 测试连接

**Steps:**
- [ ] 实现 SMS 通道配置 API（提供商凭证加密存储）
- [ ] 实现 SES 域名验证流程
- [ ] 实现通道测试端点
- [ ] 验证：配置后测试发送成功

### Task 3.4: Webhook 回调

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\Webhook.go`
- Create: `E:\workspace\apigate.hottol.com\controllers\public\WebhookController.go`
- Modify: `E:\workspace\apigate.hottol.com\repository\services\comm\UnifiedSender.go`

**Interfaces:**
- POST `/webhook/subscribe` → 注册回调
- POST `/callback/message/status` → 接收状态回调
- 签名校验：HMAC-SHA256

**Steps:**
- [ ] 创建 `Webhook` 模型：Url, Events, Secret, Status
- [ ] 在消息发送完成后异步触发 Webhook
- [ ] 实现回调签名验证
- [ ] 验证：发送消息后 Webhook 正确触发

### Task 3.5: 失败重试

**Files:**
- Create: `E:\workspace\apigate.hottol.com\repository\services\comm\RetryQueue.go`
- Modify: `E:\workspace\apigate.hottol.com\repository\utils\TaskUtils\ServiceTaskUtils.go`

**Interfaces:**
- 失败消息自动重试：阶梯退避（1min, 5min, 15min, 1h）
- 死信队列：超过最大重试次数

**Steps:**
- [ ] 实现重试队列：Redis ZSET 存储待重试消息
- [ ] 后台 job 扫描重试队列，重新发送
- [ ] 实现死信队列：`tb_message_dead_letter`
- [ ] 验证：模拟发送失败，自动重试成功

### Task 3.6: 通道熔断降级

**Files:**
- Create: `E:\workspace\apigate.hottol.com\repository\services\comm\CircuitBreaker.go`

**Interfaces:**
- 主通道失败阈值触发熔断，自动切换到备用通道
- 健康检查恢复后自动切回

**Steps:**
- [ ] 实现 Circuit Breaker 模式：Closed → Open → Half-Open
- [ ] 配置主备通道优先级
- [ ] 实现健康检查 timer
- [ ] 验证：关闭主通道后自动切换到备用

### Task 3.7: 发送记录与统计

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\controllers\Biz\comm\MessageController.go`
- Create: `E:\workspace\apigate.hottol.com\models\service\MessageStatsService.go`

**Interfaces:**
- POST `/message/record/list` → 统一发送记录
- POST `/message/stats` → 成本统计

**Steps:**
- [ ] 统一三个 channel 的发送记录表（或视图）
- [ ] 实现按租户、时间、channel 聚合统计
- [ ] 验证：记录准确，统计正确

---

## Phase 4: 文件体系

### Task 4.1: 异步生成引擎

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\controllers\biz\fliecloud\FileGenerate.go`
- Modify: `E:\workspace\apigate.hottol.com\models\Service\Generate\FileGerentor.go`

**Interfaces:**
- POST `/file-cloud/generate/task/create` → 返回 task_id
- GET `/file-cloud/generate/task/status/{id}` → 查询状态
- Webhook 通知完成

**Steps:**
- [ ] 扩展 `XlsGenerateTask` 模型添加 `Status`, `ResultUrl` 字段
- [ ] AMQP 任务队列分发生成任务
- [ ] Worker 消费任务，生成文件后上传到对象存储
- [ ] 验证：提交任务后立即返回，异步完成

### Task 4.2: 对象存储抽象层

**Files:**
- Create: `E:\workspace\apigate.hottol.com\repository\services\storage\StorageProvider.go`
- Modify: `E:\workspace\apigate.hottol.com\repository\services\storage\StorageUtils.go`

**Interfaces:**
- `StorageProvider` interface：Upload, Download, Delete, PresignUrl
- 支持 S3、阿里云 OSS、腾讯云 COS

**Steps:**
- [ ] 定义 `StorageProvider` interface
- [ ] 实现 `S3Provider`, `AliyunOssProvider`, `TencentCosProvider`
- [ ] 工厂方法根据配置选择 provider
- [ ] 验证：切换 provider 配置后上传正常

### Task 4.3: 直传/预签名

**Files:**
- Create: `E:\workspace\apigate.hottol.com\controllers\biz\fliecloud\StorageController.go`

**Interfaces:**
- POST `/storage/presign/upload` → 返回 presigned URL
- 前端直传到 OSS，无需经过后端

**Steps:**
- [ ] 实现 presigned URL 生成（5分钟有效期）
- [ ] 验证 URL 可直传文件
- [ ] 验证：上传成功后文件可访问

### Task 4.4: 网盘功能

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\models\Service\Resource\Objects\CloudDrive.go`
- Create: `E:\workspace\apigate.hottol.com\controllers\biz\service\CloudDriveController.go`

**Interfaces:**
- POST `/cloud-drive/disk/list` → 目录树
- POST `/cloud-drive/file/upload`
- POST `/cloud-drive/file/move`
- POST `/cloud-drive/file/rename`

**Steps:**
- [ ] 扩展 `CloudDiskObjects` 支持目录树结构
- [ ] 实现文件上传、移动、重命名 API
- [ ] 审计日志记录文件操作
- [ ] 验证：文件操作后目录树正确更新

### Task 4.5: 分享链接

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\ShareLink.go`
- Create: `E:\workspace\apigate.hottol.com\controllers\public\ShareController.go`

**Interfaces:**
- POST `/share/create` → 生成分享链接
- GET `/share/{code}` → 访问分享（密码保护）
- 有效期、密码、权限控制

**Steps:**
- [ ] 创建 `ShareLink` 模型：Code, FileId, Password, ExpiresAt, MaxAccess
- [ ] 实现分享链接生成和访问控制
- [ ] 验证：密码保护链接正确拒绝无密码访问

### Task 4.6: 在线预览

**Files:**
- Create: `E:\workspace\apigate.hottol.com\controllers\public\PreviewController.go`

**Interfaces:**
- GET `/preview/image/{key}`
- GET `/preview/document/{key}` → PDF/DOCX 预览

**Steps:**
- [ ] 图片预览：直接返回 OSS URL 或 base64
- [ ] PDF 预览：使用 pdf.js 或返回原生 PDF
- [ ] DOCX 预览：服务端转换为 HTML 或 PDF
- [ ] 验证：各类文件可正确预览

### Task 4.7: 安全治理

**Files:**
- Create: `E:\workspace\apigate.hottol.com\repository\services\storage\SecurityFilter.go`

**Interfaces:**
- 文件类型白名单
- 病毒扫描（集成 clamav 或类似）

**Steps:**
- [ ] 实现文件类型检查：白名单配置
- [ ] 上传后异步病毒扫描
- [ ] 拦截高风险文件类型
- [ ] 验证：上传 .exe 被拒绝

---

## Phase 5: SaaS 商业化

### Task 5.1: 套餐管理

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\Package.go`
- Create: `E:\workspace\apigate.hottol.com\controllers\admin\PackageController.go`

**Interfaces:**
- POST `/admin/package/list`
- POST `/admin/package/create` → 资源配额 + 能力开关
- POST `/admin/package/update`

**Steps:**
- [ ] 创建 `Package` 模型：Name, Quota json, Capabilities json, Price
- [ ] 实现套餐 CRUD API
- [ ] 验证：创建套餐后分配给租户生效

### Task 5.2: 配额管理

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\models\Base\TenantQuota.go`
- Create: `E:\workspace\apigate.hottol.com\models\service\QuotaService.go`

**Interfaces:**
- POST `/quota/check` → 检查是否超配额
- POST `/quota/update` → 更新配额
- GET `/quota/usage` → 查询用量

**Steps:**
- [ ] 实现配额检查中间件：在消息发送、文件上传前检查
- [ ] 实现用量聚合：按租户+资源+日统计
- [ ] 验证：超配额时操作被拒绝

### Task 5.3: 计量埋点

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\UsageEvent.go`
- Create: `E:\workspace\apigate.hottol.com\models\service\UsageService.go`

**Interfaces:**
- POST `/usage/record` → 记录计量事件
- POST `/usage/daily-aggregate` → 每日聚合

**Steps:**
- [ ] 创建 `UsageEvent` 模型：TenantId, Resource, Quantity, Timestamp
- [ ] 在消息发送、文件上传、API 调用处埋点
- [ ] 定时 job 每日聚合
- [ ] 验证：计量数据准确

### Task 5.4: 阈值告警

**Files:**
- Create: `E:\workspace\apigate.hottol.com\models\Base\AlertRule.go`
- Create: `E:\workspace\apigate.hottol.com\models\service\AlertService.go`

**Interfaces:**
- POST `/alert/rule/create` → 配置告警规则
- 80%/100% 阈值通知

**Steps:**
- [ ] 实现告警规则配置 API
- [ ] 定时 job 检查用量阈值，触发通知
- [ ] 集成消息中心发送告警
- [ ] 验证：用量达 80% 收到告警

### Task 5.5: 计费逻辑

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\models\System\Self\Recharge.go`
- Modify: `E:\workspace\apigate.hottol.com\models\Service\Finance\Accounting.go`

**Interfaces:**
- 套餐额度内预付费
- 超额按量扣减（预付费余额不足时）

**Steps:**
- [ ] 扩展 `Invoice` 模型支持预付费余额
- [ ] 实现计费引擎：套餐内免费，超额按单价扣减
- [ ] 验证：超额使用后余额正确扣减

### Task 5.6: 账单生成

**Files:**
- Create: `E:\workspace\apigate.hottol.com\controllers\admin\BillingController.go`

**Interfaces:**
- POST `/billing/generate` → 生成月度账单
- GET `/billing/list` → 账单列表
- POST `/billing/export` → 导出 PDF/Excel

**Steps:**
- [ ] 实现月度账单生成（定时 job 每月 1 日）
- [ ] 账单包含资源使用明细
- [ ] 集成文件生成引擎导出 PDF
- [ ] 验证：账单正确生成并导出

---

## Phase 6: 控制台改版

### Task 6.1: 工作台首页

**Files:**
- Modify: `E:\workspace\web.hottol.com\src\pages\Home.js`
- Modify: `E:\workspace\web.hottol.com\src\utils\apis.js`

**Interfaces:**
- 新增 API：`system/dashboard/overview`（用量概览、今日消耗）
- 显示：配额占用、今日消耗、快捷入口

**Steps:**
- [ ] 添加 `getDashboardOverview` API
- [ ] 改造 `Home.js`：新增用量卡片（配额饼图、今日消耗折线）
- [ ] 保留原有服务导航和最近订单
- [ ] 验证：首页显示正确的用量数据

### Task 6.2: 服务区分组

**Files:**
- Modify: `E:\workspace\web.hottol.com\src\layout\Layout.js`
- Modify: `E:\workspace\web.hottol.com\src\utils\apis.js`

**Interfaces:**
- 服务区分组：授权 / 消息 / 文件 / 报表 / 翻译 / 调度 / 工作流 / 备份 / INP

**Steps:**
- [ ] 后端新增 `/system/menu/group/list` 返回分组结构
- [ ] 前端渲染分组菜单（ProLayout 的 menu 配置）
- [ ] 验证：菜单按组显示

### Task 6.3: 管理区分组

**Files:**
- Modify: `E:\workspace\web.hottol.com\src\layout\Layout.js`

**Interfaces:**
- 管理区分组：组织与成员 / 套餐与用量 / 费用中心 / 开放平台 / 系统设置

**Steps:**
- [ ] 后端新增管理区菜单分组
- [ ] 前端添加管理区菜单项
- [ ] 验证：管理员可见管理区

### Task 6.4: 动态菜单

**Files:**
- Modify: `E:\workspace\web.hottol.com\src\utils\apis.js`
- Modify: `E:\workspace\web.hottol.com\src\layout\Layout.js`

**Interfaces:**
- 菜单 = 角色权限 ∩ 套餐能力 ∩ 非隐藏模块

**Steps:**
- [ ] 后端 `/system/user/menu/list` 增加过滤逻辑
- [ ] 前端接收菜单数据后直接渲染（已支持）
- [ ] 验证：不同租户/角色显示不同菜单

### Task 6.5: 租户切换

**Files:**
- Modify: `E:\workspace\web.hottol.com\src\layout\Layout.js`
- Modify: `E:\workspace\web.hottol.com\src\utils\request.js`

**Interfaces:**
- Header 显示当前租户名和 logo
- 多租户用户可切换租户

**Steps:**
- [ ] 后端 `/system/tenant/list` 返回当前用户所属租户
- [ ] 前端 Header 添加租户切换下拉
- [ ] 切换后更新 `tenant_id` 请求头
- [ ] 验证：切换租户后菜单和数据正确更新

### Task 6.6: 权限路由守卫

**Files:**
- Create: `E:\workspace\web.hottol.com\src\components\ProtectedRoute.js`
- Create: `E:\workspace\web.hottol.com\src\pages\NoPermission.js`
- Modify: `E:\workspace\web.hottol.com\src\routes\router.js`

**Interfaces:**
- 未授权路由跳转 `/no-permission`

**Steps:**
- [ ] 创建 `NoPermission` 页面组件
- [ ] 创建 `ProtectedRoute` HOC：检查用户权限
- [ ] 路由配置中包裹 `ProtectedRoute`
- [ ] 验证：无权限用户访问被拦截

---

## 迁移与收尾

### Task 7.1: 存量数据迁移

**Files:**
- Create: `E:\workspace\apigate.hottol.com\migrations\002_migrate_merchant_to_tenant.sql`
- Create: `E:\workspace\apigate.hottol.com\controllers\admin\MigrationController.go`

**Interfaces:**
- `tb_merchant` → `tb_tenant` 映射
- `tb_user` 添加 `tenant_id` 字段

**Steps:**
- [ ] 编写迁移 SQL：`INSERT INTO tb_tenant SELECT id, name, domain, 'active' FROM tb_merchant`
- [ ] 更新 `tb_user`：`ALTER TABLE tb_user ADD COLUMN tenant_id INT REFERENCES tb_tenant(id)`
- [ ] 批量更新：`UPDATE tb_user SET tenant_id = merchant_id`
- [ ] 验证：迁移后用户登录正常

### Task 7.2: 登录态平滑迁移

**Files:**
- Modify: `E:\workspace\apigate.hottol.com\repository\middleware\CompatFilter.go`
- Modify: `E:\workspace\web.hottol.com\src\pages\SSO.js`

**Interfaces:**
- 双写兼容：同时支持 `merchant_id` 和 `tenant_id`
- JWT claim 向后兼容

**Steps:**
- [ ] JWT claim 添加 `merchant_id`（兼容旧前端）
- [ ] 前端 SSO.js 兼容两种 claim
- [ ] 验证：新旧前端均可登录

### Task 7.3: 回滚预案

**Files:**
- Create: `E:\workspace\apigate.hottol.com\docs\rollback-plan.md`

**Interfaces:**
- 步骤：停止新服务 → 回滚数据库 → 启动旧服务

**Steps:**
- [ ] 记录所有 DB 变更（SQL 脚本）
- [ ] 记录配置变更点
- [ ] 准备回滚脚本
- [ ] 验证：回滚步骤文档完整

### Task 7.4: 端到端验收测试

**Files:**
- Create: `E:\workspace\apigate.hottol.com\tests\e2e\tenant_test.go`
- Create: `E:\workspace\web.hottol.com\tests\e2e\console.spec.js`

**Interfaces:**
- 三大体系 + 商业化闭环测试

**Steps:**
- [ ] 编写后端测试：租户 CRUD、OAuth2 flow、消息发送
- [ ] 编写前端测试：登录、菜单、租户切换
- [ ] 验证：所有测试通过

### Task 7.5: 文档更新

**Files:**
- Create: `E:\workspace\apigate.hottol.com\docs\api-reference.md`
- Create: `E:\workspace\web.hottol.com\docs\developer-guide.md`

**Interfaces:**
- API 文档、内嵌文档

**Steps:**
- [ ] 更新 Swagger 文档
- [ ] 编写开发者接入文档
- [ ] 验证：文档覆盖所有新 API

---

## 验收标准

1. 所有 36 个任务完成
2. 后端 `go build ./...` 无错误
3. 前端 `npm run build` 无错误
4. 所有端到端测试通过
5. 无数据丢失（迁移验证）

---

## 实施说明

本计划覆盖两个仓库的变更：
- **Backend (apigate)**: `E:\workspace\apigate.hottol.com`
- **Frontend (web)**: `E:\workspace\web.hottol.com`

执行时需注意：
1. 后端优先完成 Phase 0-1（基座），再迭代其他模块
2. 前端改造依赖后端 API，需保持接口兼容
3. 每阶段完成后运行验证命令
4. 数据迁移阶段需谨慎，建议先在测试环境验证