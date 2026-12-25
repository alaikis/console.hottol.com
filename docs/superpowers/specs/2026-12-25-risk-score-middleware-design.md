---
impetus_change: improve-login-verification-and-context-docs
role: technical-design
canonical_spec: openspec
---

# 风险评分中间件设计文档

> 对应 delta spec：`openspec/specs/login-verification/spec.md`（REQ-1 ~ REQ-5）

## 1. 整体架构

```
HTTP 登录请求（/graph/signin）
    │
    ▼
[认证过滤器] 验证账号密码
    │
    ▼
[风险评分中间件 RiskScoreMiddleware]
    │  并行/顺序采集因子 → 加权计算 → 阈值判定
    │
    ├─ 设备指纹采集  ──► 本地标识匹配
    ├─ IP 信誉查询   ──► 缓存 + 威胁情报
    ├─ 行为特征分析  ──► 前端埋点数据
    └─ 历史统计查询  ──► 失败次数 + 时间间隔
    │
    ▼
输出：{ verify_type, risk_score, factors }
    │
    ▼
[登录控制器] 原逻辑继续，响应中附加 risk 字段
```

中间件在账号密码校验通过后、返回响应前插入，不改变现有登录接口路径与响应信封结构。

## 2. 评分因子与权重

| 因子 | 权重 | 分值范围 | 数据来源 | 采集方式 |
|------|------|----------|----------|----------|
| 设备指纹 | 30% | 0-30 | 前端 Canvas 指纹 + localStorage 标识 | 前端 POST `/system/device/fingerprint` |
| IP 信誉 | 25% | 0-25 | 本地缓存 + 外部威胁情报（可选） | 服务端 IP 解析 + 本地 blacklist 表 |
| 行为特征 | 20% | 0-20 | 前端埋点（鼠标轨迹、输入节奏） | 前端 POST `/system/behavior/sample` |
| 历史失败次数 | 15% | 0-15 | 本地 Redis 计数（user_id + IP） | 服务端 Redis INCR + TTL |
| 时间间隔 | 10% | 0-10 | 上次成功登录时间 | 服务端数据库查询 |

**总分**：0-100，分数越高风险越大。

## 3. 阈值划分

| verify_type | risk_score | 说明 |
|-------------|------------|------|
| `none` | < 30 | 低风险：已知设备 + 信任 IP + 行为正常 |
| `slide` | 30 ≤ score < 70 | 中风险：新设备/陌生 IP/行为异常 |
| `captcha` | ≥ 70 | 高风险：多次失败 + 异常 IP + 新设备 |

**默认降级**：若风险评分中间件异常（超时、因子缺失），`verify_type` 降级为 `captcha`，保证安全性不低于现有流程。

## 4. 设备指纹采集

### 4.1 前端采集

前端在登录页加载时通过 Canvas 生成指纹，存入 localStorage，登录时随请求提交。

```
Canvas 指纹生成：
1. 绘制带随机文本的 Canvas
2. 提取 canvas.toDataURL() 哈希值
3. 结合 UserAgent + Screen + Timezone 生成特征串
4. 存入 localStorage['device_fingerprint']
5. 登录请求头携带 X-Device-Fingerprint
```

### 4.2 后端匹配

```go
// 伪代码
func MatchDevice(userID string, fingerprint string) DeviceMatchResult {
    known := db.QueryDevice(userID, fingerprint)
    if known != nil && known.TrustLevel >= 2 {
        return DeviceMatchResult{Score: 0, Label: "known"}
    }
    if known != nil && known.TrustLevel == 1 {
        return DeviceMatchResult{Score: 10, Label: "seen"}
    }
    return DeviceMatchResult{Score: 30, Label: "new"}
}
```

`TrustLevel` 规则：
- `2`：已完成过至少 1 次有效登录
- `1`：曾经提交过但未完成验证
- `0`：首次出现

## 5. IP 信誉查询

### 5.1 本地缓存

使用 Redis 存储 IP 信誉评分，TTL 24h：

```
Key: ip:reputation:{ip_hash}
Value: { score, source, updated_at }
TTL: 86400s
```

评分规则：
- 内网 IP / 已知办公区段：score = 0
- 历史清白（无异常登录记录）：score = 5
- 属于代理/VPN 出口段（本地名单）：score = 15
- 历史有暴力破解记录：score = 25

### 5.2 外部威胁情报（可选，Phase 2）

若部署了威胁情报服务（如 AbuseIPDB、Virustotal），通过 gRPC/HTTP 查询：

```go
type ThreatIntelClient interface {
    QueryIP(ctx context.Context, ip string) (*ThreatIntelResult, error)
}
```

查询超时 200ms，超时则降级为本地评分，不阻塞登录。

## 6. 行为特征采集

### 6.1 前端埋点

登录表单加载后启动采样，以 100ms 间隔采集：

```javascript
// 埋点数据结构
{
    events: [
        { type: "mousemove", x: 100, y: 200, t: 1200 },
        { type: "keydown", key: "a", t: 1250 },
        { type: "focus", target: "username", t: 1100 }
    ],
    duration: 5000,      // 采样总时长
    eventCount: 42       // 事件总数
}
```

行为特征指标：
- **鼠标移动方差**：正常用户鼠标路径有随机性，脚本轨迹过于直线
- **输入节奏**：人类打字间隔不均匀（std > 50ms），机器输入过于规律
- **页面停留时间**：< 1s 直接提交判定为 suspicious

### 6.2 后端分析

```go
func AnalyzeBehavior(samples *BehaviorSamples) BehaviorResult {
    score := 0
    if samples.Duration < 1000 && samples.EventCount < 5 {
        score += 10  // 过快提交
    }
    if isLinearPath(samples.Events) {
        score += 5   // 轨迹过于直线
    }
    if isRhythmicInput(samples.Events) {
        score += 5   // 输入节奏过于规律
    }
    return BehaviorResult{Score: score, Label: label(score)}
}
```

## 7. 中间件实现

### 7.1 接口签名

```go
type RiskScoreMiddleware struct {
    DeviceRepo    DeviceRepository
    IPRepo        IPReputationRepository
    RedisClient   *redis.Client
    ThreatIntel   ThreatIntelClient  // optional
}

func (m *RiskScoreMiddleware) Handle(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        if r.URL.Path != "/graph/signin" || r.Method != http.MethodPost {
            next.ServeHTTP(w, r)
            return
        }

        ctx, cancel := context.WithTimeout(r.Context(), 300*time.Millisecond)
        defer cancel()

        score, factors, err := m.evaluate(ctx, r)
        if err != nil {
            // 中间件异常，降级为 captcha
            score, factors = 70, map[string]string{"error": "middleware_timeout"}
        }

        // 将 risk 信息写入请求上下文，供控制器使用
        ctx = context.WithValue(ctx, "risk_score", score)
        ctx = context.WithValue(ctx, "risk_factors", factors)
        ctx = context.WithValue(ctx, "verify_type", classify(score))

        next.ServeHTTP(w, r.WithContext(ctx))
    })
}
```

### 7.2 响应格式

控制器在原有响应基础上附加可选字段：

```json
{
    "code": 200,
    "data": { "token": "...", "user_info": { ... } },
    "verify_type": "none",
    "risk_score": 25,
    "factors": {
        "device": "known",
        "ip_reputation": "low_risk",
        "behavior": "matched"
    }
}
```

**向后兼容**：旧版本前端不识别 `verify_type` 字段时，前端 `SSO.js` 默认行为为直接进入数字验证码兜底流程（`captcha`），保证安全性不低于现状。

## 8. 数据表设计

### 8.1 设备指纹表

```sql
CREATE TABLE tb_device_fingerprints (
    id          BIGSERIAL PRIMARY KEY,
    user_id     VARCHAR(64) NOT NULL,
    fingerprint VARCHAR(128) NOT NULL,
    trust_level INT DEFAULT 0,          -- 0:new, 1:seen, 2:known
    first_seen  TIMESTAMP NOT NULL DEFAULT NOW(),
    last_seen   TIMESTAMP NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, fingerprint)
);
CREATE INDEX idx_device_user ON tb_device_fingerprints(user_id);
```

### 8.2 IP 信誉表（可选）

```sql
CREATE TABLE tb_ip_reputations (
    ip_hash     VARCHAR(64) PRIMARY KEY,
    score       INT DEFAULT 0,
    source      VARCHAR(32) DEFAULT 'local',  -- local / threat_intel
    reason      TEXT,
    updated_at  TIMESTAMP NOT NULL DEFAULT NOW()
);
```

## 9. 前端对接点

### 9.1 新增 API：设备指纹上报

```
POST /system/device/fingerprint
Request: { fingerprint: string, user_agent: string, screen: string }
Response: { code: 200, trust_level: number }
```

### 9.2 新增 API：行为样本上报

```
POST /system/behavior/sample
Request: { user_id: string, samples: BehaviorSamples }
Response: { code: 200 }
```

### 9.3 登录响应扩展

前端 `SSO.js` 解析新增字段：

```javascript
// 当前
const { code, data } = resp.data;

// 新增（可选字段，不破坏现有逻辑）
const { verify_type, risk_score, factors } = resp.data;
// verify_type: 'none' | 'slide' | 'captcha'
```

## 10. 灰度与监控

| 指标 | 目标 | 告警阈值 |
|------|------|----------|
| 误拦截率（none→slide/captcha 后被投诉） | < 2% | > 5% |
| 滑动拼图完成率 | > 85% | < 70% |
| 登录平均耗时（含评分） | < 200ms | > 500ms |
| 中间件超时率 | < 0.1% | > 1% |

## 11. 实施顺序

1. 设备指纹表迁移 + 前端埋点
2. IP 信誉本地缓存 + Redis 结构
3. 风险评分中间件开发（单元测试覆盖各因子）
4. 登录控制器集成中间件 + 响应字段扩展
5. 前端 SSO.js 增加 verify_type 分支
6. 内部灰度 + 指标监控
7. 阈值调优 + 全量上线

## 12. 开放问题

- 威胁情报 API 选型（AbuseIPDB / 自建 / 其他）？
- 设备指纹过期策略（建议 30 天未活跃则降级为 new）
- 滑动拼图组件最终选型（自研 vs 开源，待 Task 1 调研结论）
