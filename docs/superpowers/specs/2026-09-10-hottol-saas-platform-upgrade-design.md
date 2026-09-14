---
impetus_change: hottol-saas-platform-upgrade
role: technical-design
canonical_spec: openspec
---

# 技术设计文档：HOTTOL 多租户公共服务平台升级

## 1. 概述

将私有中台升级为多租户公共服务平台，以五大中心架构实现。技术设计聚焦于实现方案、数据架构、兼容性设计。

## 2. 五大中心架构

### 2.1 统一授权与验证中心（IAM）
- **核心功能**：OAuth2.0/OIDC、账号体系、RBAC、开发者应用、审计
- **技术方案**：
  - OAuth2.0 授权端点：`/oauth2/authorize`, `/oauth2/token`
  - RBAC：权限点注册 → 角色 → 用户绑定
  - 现有 User 表扩展租户字段，兼容 Merchant→Tenant 映射

### 2.2 消息中心
- **核心功能**：SMS/SES/Push 统一管理入口
- **技术方案**：
  - 前端统一 UI，后端不动（保持现有接口）
  - 统一展示发送记录（三个 Tab）
  - 模板/签名管理各自独立

### 2.3 文件中心
- **核心功能**：异步生成、对象存储、网盘、分享
- **技术方案**：
  - 任务队列（RabbitMQ）异步生成 Excel/PDF
  - 多厂商 S3 兼容存储抽象层
  - 预签名 URL 直传

### 2.4 运维中心
- **核心功能**：计划任务、备份、同步、内网穿透、工作流
- **技术方案**：
  - Scheduler 保持现有架构
  - 备份：定时任务 + 异地存储
  - INP：现有代码不变

### 2.5 AI与商业智能
- **核心功能**：翻译、报表、爬虫
- **技术方案**：
  - 翻译：现有语料库管理
  - 报表：模板设计 + 数据生成
  - 爬虫：引擎/目标/规则/模型/快照

## 3. 菜单多版本设计

### 3.1 数据库扩展

```sql
ALTER TABLE tb_menus ADD COLUMN version INT DEFAULT 1;
ALTER TABLE tb_menus ADD COLUMN tenant_id VARCHAR(64);
ALTER TABLE tb_menus ADD COLUMN status VARCHAR(20) DEFAULT 'active';
```

### 3.2 配置驱动

| 配置项 | 代码 | 位置 |
|--------|------|------|
| 支持的菜单版本 | `supported_menu_versions` | tb_system_config |
| 默认菜单版本 | `default_menu_version` | tb_system_config |
| 租户选择的版本 | `tenant_menu_version` | 租户配置表 |

### 3.3 版本选择逻辑

```
IF tenant_menu_version IN supported_menu_versions
    THEN 使用 tenant_menu_version
ELSE
    THEN 使用 default_menu_version
```

## 4. 私有模块隐藏

### 4.1 需隐藏的菜单 ID

| ID | 名称 |
|----|------|
| 4 | 解决方案 |
| 10 | 跨境专线 |
| 11 | 云仓 |
| 26 | 应用市场 |
| 30 | 微应用 |
| 34 | 托管服务 |
| 35 | 小程序 |
| 36 | 公众号 |
| 39 | 软件即应用 |

### 4.2 隐藏方案

- 方案 A：物理删除菜单数据（不可恢复）
- 方案 B：设置 `status = 'hidden'`，配置驱动显示（推荐）

**选择**：方案 B，添加 `status` 字段控制显示。

## 5. 数据迁移设计

### 5.1 Merchant → Tenant 映射

```sql
-- 现有 merchant_id → tenant_id 映射
ALTER TABLE tb_user ADD COLUMN tenant_id VARCHAR(64);
UPDATE tb_user u 
SET tenant_id = (SELECT CONCAT('tenant_', m.id) FROM tb_merchant m WHERE m.id = u.merchant_id);
```

### 5.2 兼容层设计

- 旧接口保持 `merchant_id` 字段
- 新增租户过滤中间件自动注入 `tenant_id`
- 双写兼容：旧字段 + 新字段同时写入

## 6. 关键风险与缓解

| 风险 | 缓解措施 |
|------|----------|
| 租户数据隔离 | Repository 层统一注入 tenant_id 过滤 |
| 旧接口兼容 | 双写兼容层 + 回滚预案 |
| 菜单版本管理 | 版本字段 + 配置驱动 |
| 性能下降 | 索引优化 + 读写分离 |

### 6.1 全局约束：向后兼容与持续可用（Backward Compatibility）

**本升级全过程的最高优先级约束：引入 SaaS/多租户能力不得使任何既有功能失效、降级或不可访问。**

落地约定：

1. **存量接口零行为变更**：所有既有端点（路径、参数、响应包络、错误码、分页语义）保持行为一致。重构（四层分层、T1.6 试点、T2.7 兼容层）必须维持等价性；模块清理（T0.5）只隐藏配置驱动的私有模块入口，不破坏 `/system/user/menu/list` 的响应结构。
2. **登录态兼容**：旧 JWT（无 tenant_id/session_id claim）迁移期内免重签继续有效（T2.6/T7.2 回退链 `X-Tenant-Id → JWT tenant_id → User.TenantId → Merchant.Id`）；merchant_id 与 tenant_id 双写并存直至旧客户端下线。
3. **渐进式接入**：消息统一发送（T3.1）、配额（T5.2）等新能力接入既有热路径时，失败必须 fail-open 或非阻塞（Release/Warn-only），不得阻断原发送/上传/登录流程。
4. **回归门禁**：验收测试（T7.4 ACCEPTANCE.md + go test/npm test）必须包含「存量功能回归」用例，证明升级后原功能持续可用；回滚预案（T7.3）保证可恢复到升级前行为。
5. **设计评审红线**：任何改动若使既有功能失效（路由消失、响应结构变化、凭证失效、菜单不可达），须在 Step 4 走 spec 增量评估，不得静默引入。

> 该约束已在 build 阶段（2026-09-13）按用户要求补充，作为 T7.4 验收与后续 verify 阶段的强制项。

## 7. 实施顺序

1. Phase 0：基座清理（配置外置、菜单扩展字段）
2. Phase 1：四层分层 + 租户基座
3. Phase 2：授权体系
4. Phase 3：消息体系（前端统一）
5. Phase 4：文件体系
6. Phase 5：商业化
7. Phase 6：控制台改版