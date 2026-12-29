---
impetus_change: improve-login-verification-and-context-docs
role: technical-design
canonical_spec: openspec
archived-with: 2026-12-29-improve-login-verification-and-context-docs
status: final
---

# 登录验证与上下文压缩规范 · 技术设计文档

## 1. 背景与目标

### 1.1 问题

- 后端数字验证码渲染不稳定，出现数字显示不全、无法刷新的问题，导致用户登录失败。
- 长会话开发中缺乏标准化的上下文压缩与保留机制，上下文丢失频繁，开发规范执行不一致。

### 1.2 目标

- 将登录验证从单一数字验证码升级为**风险驱动的分层验证**：低风险无感通过、中风险轻度干预（滑动拼图）、高风险保留数字验证码兜底。
- 将上下文压缩机制固化为 AGENTS.md 强制规范，明确触发时机、落盘格式与恢复流程。

### 1.3 范围

- 前端：`src/pages/SSO.js` 增加 `verify_type` 分支渲染；`src/utils/request.js` 保持不变。
- 后端：apigate 登录接口增加风险评分中间件，返回 `verify_type` 与 `risk_score`。
- 规范：AGENTS.md 新增第 9 节「上下文压缩规范」。
- 不引入第三方付费验证服务；不重构现有 OAuth2/JWT 架构。

## 2. 架构设计

### 2.1 登录验证分层策略

```
用户发起登录
    │
    ▼
后端风险评分中间件
    │
    ├─ risk_score < 30  ──► verify_type = "none"      （无感通过）
    │
    ├─ 30 <= risk_score < 70  ──► verify_type = "slide"  （滑动拼图）
    │
    └─ risk_score >= 70  ──► verify_type = "captcha"     （数字验证码兜底）
```

### 2.2 风险评分因子

| 因子 | 权重 | 说明 |
|------|------|------|
| 设备指纹 | 高 | 浏览器指纹、本地存储标识、known device 标记 |
| IP 信誉 | 中 | 数据中心 IP、代理/VPN 标记、历史异常 IP |
| 行为特征 | 中 | 鼠标移动轨迹、输入节奏、页面停留时间 |
| 历史失败次数 | 高 | 同一账号近期登录失败累计 |
| 时间间隔 | 低 | 距上次成功登录的时间间隔 |

### 2.3 前端 SSO 流程变更

当前 `SSO.js` 只处理 `loading/success/error` 三种状态。新增 `verify_type` 后：

1. 用户在 graph 登录页完成身份验证后，后端返回 `verify_type` 与可选的风险字段。
2. 前端 `/sso` 页面根据 `verify_type` 渲染对应组件：
   - `none`：直接进入 `handleExchange` 兑换 token
   - `slide`：渲染滑动拼图组件，验证通过后调用 `handleExchange`
   - `captcha`：渲染数字验证码输入框，验证通过后调用 `handleExchange`
3. 验证组件与 `handleExchange` 解耦，通过回调或 Promise 传递验证结果。

### 2.4 滑动拼图组件选型

**推荐方案**：`react-draggable-captcha`（轻量、无外部依赖、支持 Touch 事件）

- 备选：`@ant-design/mobile` 的验证码组件（需引入移动端依赖，包体积增加）
- 自研：基于 `react-draggable` 封装，50 行内可完成核心逻辑

### 2.5 上下文压缩规范

在 AGENTS.md 中新增第 9 节，内容包括：

- **触发时机**：
  - 单次会话上下文接近模型限制时
  - 长任务中途保存时
  - 任务切换前
- **压缩输出**：
  - JSON 索引文件：`openspec/changes/<name>/.impetus/handoff/spec-context.json`
  - Markdown 摘要：`openspec/changes/<name>/.impetus/handoff/spec-context.md`
- **恢复标准动作**：
  - `impetus-state check <name> <phase> --recover`
  - 恢复脚本输出 Recovery action，按指示继续
- **强制要求**：
  - 任何导致上下文压缩的操作后，必须在最终回复中注明恢复路径
  - 禁止手工编辑 `.impetus.yaml`，必须通过 `impetus-state set` 更新

## 3. 数据流

### 3.1 登录验证数据流

```
用户输入账号密码
    │
    ▼
后端 /graph/signin（或现有登录端点）
    │
    ▼
风险评分中间件
    │  输出：{ verify_type, risk_score, factors }
    ▼
前端 /sso 页面
    │  根据 verify_type 渲染验证组件
    ▼
验证通过 → HttpPost("graph/exchangetoken", { code }) → 登录成功
```

### 3.2 上下文压缩数据流

```
会话超长 / 任务切换
    │
    ▼
impetus-handoff.sh 生成 spec-context.json + spec-context.md
    │
    ▼
.impetus.yaml 写入 handoff_context + handoff_hash
    │
    ▼
上下文压缩完成
    │
    ▼
恢复时：impetus-state check <name> <phase> --recover
```

## 4. 接口约定

### 4.1 后端响应扩展

现有登录成功响应保持不变，新增可选字段：

```json
{
  "code": 200,
  "data": { ... },
  "verify_type": "none",
  "risk_score": 25,
  "factors": {
    "device": "known",
    "ip_reputation": "low_risk",
    "behavior": "matched"
  }
}
```

`verify_type` 可选值：`none` | `slide` | `captcha`

### 4.2 前端验证结果回调

验证组件通过 Promise 返回结果：

```javascript
// 伪代码
const verified = await renderVerifyComponent({ verify_type, onSuccess })
if (verified) {
  this.handleExchange()
}
```

## 5. 风险与缓解

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| 行为分析误判率 | 正常用户被拦截 | 设置宽松阈值，保留验证码兜底；灰度期监控误判率 |
| 滑动拼图组件兼容性 | 移动端体验差 | 优先使用 Touch 事件适配，备选降级为数字验证码 |
| 上下文压缩信息丢失 | 恢复后状态不一致 | 强制校验 handoff hash，失败时回退到 proposal 重读 |
| 后端风险评分性能 | 登录延迟增加 | 评分逻辑异步执行，不阻塞登录主流程 |

## 6. 实施步骤

### Phase 1：规范先行

1. 更新 AGENTS.md，新增第 9 节「上下文压缩规范」
2. 在 `openspec/specs/login-verification/spec.md` 中定义 `verify_type` 响应格式与风险评分阈值

### Phase 2：后端实现（apigate）

1. 实现设备指纹采集中间件
2. 实现 IP 信誉查询（本地缓存 + 外部威胁情报 API）
3. 实现行为特征分析（鼠标轨迹、输入节奏）
4. 登录接口增加风险评分逻辑，返回 `verify_type`

### Phase 3：前端实现

1. 封装滑动拼图验证组件
2. 修改 `SSO.js`，增加 `verify_type` 分支渲染
3. 与后端联调，验证三层验证流程

### Phase 4：灰度与观测

1. 内部测试账号灰度
2. 监控误判率、登录成功率、平均验证时间
3. 全量上线

## 7. 开放问题

- 滑动拼图验证具体使用哪个开源组件？（待技术调研确认，推荐 `react-draggable-captcha`）
- 上下文压缩的最大 token 阈值如何设定？（待根据模型上下文窗口调整，建议 100K tokens）
- 设备指纹本地存储标识的过期策略？（建议 30 天，用户主动清除浏览器数据时失效）

## 8. 开放问题回填（fix-residual-accepted-deviations，2026-12-29）

- **OQ-1 滑动验证码选型**：已选定**自建滑动拼图**（`v1/src/components/Verify/SlideCaptcha.js`，DOM `<img>`/CSS 背景渲染后端生成的 base64 拼图 + 后端 Redis 存 gapX 比对，误差 ≤12px），**未引入** `react-draggable-captcha` 等开源库。理由：零第三方依赖、与现有 SSO 流程集成、阈值与素材可控；核验经后端 `/graph/slide`（拉素材）+ `/graph/slide/verify`（`captchaId`+`userX` 比对）完成，前端不再纯阈值判定。apigate `/graph/slide` 路由已加 POST（`[get, post]`）以配合前端 `HttpPost` 拉取；响应不下发 `gapX`（答案），仅返回 `gapY` 用于拼图纵向定位，核验成功后消费 `captchaId` 防重放。
- **OQ-2 token 阈值 / verify_type 触发策略**：`verify_type` 由后端按风险评分中间件下发（`none` / `slide` / `captcha`）；低风险无感直接兑换 token，中风险渲染自建滑动拼图、成功后签发 `captcha_verified:{captchaId}`（Redis 60s 有效）供 `graph/auth/getjwt` 校验，高风险保留数字验证码兜底。token 兑换失败 3 秒倒计时跳回目标页，避免死锁。上下文压缩 token 阈值沿用「建议 100K，按模型窗口调整」，由 AGENTS.md §9 固化。
