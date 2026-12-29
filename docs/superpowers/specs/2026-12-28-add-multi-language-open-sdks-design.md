---
impetus_change: add-multi-language-open-sdks
role: technical-design
canonical_spec: openspec
---

# HOTTOL 多语言 Open SDK 封装 — 技术设计

## 背景

`public/sdk/hottol-open-sdk.js` 已在提交 `7b91051` 中上线浏览器 UMD 版本。仓库根目录新出现的 `sdk/` 目录包含 Python、JavaScript/TypeScript、PHP、Java、Go 五套语言 SDK，目前全部未跟踪、未验证。

本设计目标：补齐并验收多语言 SDK 封装，使其可被外部开发者直接安装、运行、签名并调用 HOTTOL 开放平台。

## 架构决策

### 1. 语言实现策略

- 所有 SDK 使用各自语言标准库实现签名与 HTTP 请求，避免第三方依赖。
- JavaScript 与 TypeScript 共享同一实现（`index.js` + `index.d.ts`）。
- 各语言 SDK 保持 `key`/`secret`/`tenantId`/`token` 配置项一致。
- Java 使用 `HttpURLConnection` 而非 OkHttp；PHP 使用 `curl`；Python 使用 `urllib`；Go 使用 `net/http`。

### 2. 签名算法统一

- 参数按 key 字典序拼接为 `k=v&k2=v2`。
- 对象/数组递归按 key 排序后紧凑 JSON 序列化；`null` 视为空串；布尔为 `true/false`。
- `HMAC-SHA256(secret)` 生成小写 hex，再对 hex 字符串做 Base64。
- 跨语言测试向量：`{a:{x:[true,"hi"],y:1},b:"2"}` + `secret="test-secret"` → `MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg==`

### 3. 请求/响应信封

- 管理面：`{ key, bizContent: JSON(params + timestamp + nonce) }`，`Authorization` 头携带签名。
- 开放网关：`openPost` 直接 POST JSON。
- 业务接口：`Authorization: AppToken <base64-JWT>`。
- 所有请求自动携带 `X-Tenant-Id`（若已设置）。
- 成功响应：`{ ok, success, code: 200, data, ... }`；HTTP 非 2xx 或 `code != 200` 抛出 `HottolError`。

### 4. 便捷方法对齐

- 各语言暴露 `getLanguages / getCountries / getCurrencies / getCurrentUser / getUserMenu / sendSms / sendEmail` 等常用端点。
- 与 `public/sdk/hottol-open-sdk.js` 的 UMD 行为保持一致。

## 数据流

```
外部开发者
   │
   ▼
HottolClient（各语言）
   │  配置 key / secret / tenantId / token
   ▼
签名（HMAC-SHA256 → hex → base64）
   ▼
HTTP 请求（/admin/* 或 /open/* 或 业务端点）
   ▼
HOTTOL 开放平台（apigate）
   ▼
响应信封 { code: 200, data, ... }
```

## 测试策略

- 每语言至少一个单元测试覆盖签名向量、管理面 POST、开放网关 POST、错误处理。
- 测试命令记录在 `sdk/README.md`，后续可接入 CI。
- 使用 `public/openapi/hottol-openapi.json` 校验路径一致性。

## 范围

- 纳入版本控制：`sdk/` 目录全部文件
- 不修改后端鉴权逻辑
- 不实施各语言 SDK 的发布流水线
- 不扩展其他语言（.NET、Ruby 等）

## 验证标准

- 全语言测试通过
- 签名向量一致
- 便捷方法端点与 OpenAPI 一致
- 文档可被新开发者独立照做
