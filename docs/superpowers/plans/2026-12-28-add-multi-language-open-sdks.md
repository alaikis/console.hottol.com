---
change: add-multi-language-open-sdks
design-doc: docs/superpowers/specs/2026-12-28-add-multi-language-open-sdks-design.md
base-ref: 7b91051b6699d5eb10b0800557843050abb9c092
---

# HOTTOL 多语言 Open SDK 封装 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 验收并修复 `sdk/` 目录下 Python、JavaScript、PHP、Java、Go 五套语言 SDK，确保签名、HTTP、错误处理与文档跨语言一致，全部测试通过。

**Architecture:** 各语言 SDK 使用标准库实现 HMAC-SHA256 签名与 HTTP 客户端；签名算法统一为参数按 key 字典序拼接 → HMAC → 小写 hex → Base64；管理面请求包裹 `{key, bizContent}`；开放网关使用 `openPost`；业务接口使用 `AppToken`；所有请求自动携带 `X-Tenant-Id`。

**Tech Stack:** Python 3.8+、Node.js 18+、Go 1.20+、Java JDK 17+、PHP 8.1+，均无第三方依赖。

## Global Constraints

- 签名向量：`{a:{x:[true,"hi"],y:1},b:"2"}` + `secret="test-secret"` → `MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg==`
- 管理面请求体：`{ key, bizContent: JSON.stringify(params + timestamp + nonce) }`
- 开放网关地址：`https://api.hottol.com/op`
- 管理面/业务地址：`https://api.hottol.com/iam`
- 响应信封：`{ ok, success, code: 200, data, msg, timestamp }`
- 业务错误：`code != 200` 抛出 `HottolError`

---

### Task 1: Python SDK 验证与修复

**Files:**
- Verify: `sdk/python/hottol_open/client.py`
- Verify: `sdk/python/hottol_open/__init__.py`
- Test: `sdk/python/tests/test_client.py`

**Interfaces:**
- Consumes: 跨语言签名向量
- Produces: 可运行的 Python SDK 与通过的 `python -m unittest`

- [ ] **Step 1: 运行 Python 测试**

```bash
PYTHONPATH=sdk/python python -m unittest discover -s sdk/python/tests -v
```

Expected: 全部 PASS；若 FAIL，记录失败项。

- [ ] **Step 2: 修复失败项**

根据测试输出修复 `sdk/python/hottol_open/client.py` 中签名、JSON 序列化或 HTTP 错误处理逻辑。

- [ ] **Step 3: 重新运行测试确认通过**

```bash
PYTHONPATH=sdk/python python -m unittest discover -s sdk/python/tests -v
```

Expected: 全部 PASS。

---

### Task 2: JavaScript/TypeScript SDK 验证与修复

**Files:**
- Verify: `sdk/javascript/index.js`
- Verify: `sdk/javascript/index.d.ts`
- Test: `sdk/javascript/test/client.test.js`

**Interfaces:**
- Consumes: 跨语言签名向量
- Produces: 可运行的 JS/TS SDK 与通过的 `node --test`

- [ ] **Step 1: 运行 JavaScript 测试**

```bash
node --test sdk/javascript/test/client.test.js
```

Expected: 全部 PASS；若 FAIL，记录失败项。

- [ ] **Step 2: 修复失败项**

根据测试输出修复 `sdk/javascript/index.js` 中 Web Crypto 签名、fetch mock 或错误处理逻辑。

- [ ] **Step 3: 重新运行测试确认通过**

```bash
node --test sdk/javascript/test/client.test.js
```

Expected: 全部 PASS。

- [ ] **Step 4: 验证类型定义与实现一致**

检查 `sdk/javascript/index.d.ts` 中 `HottolClient`、`HottolError`、`getSignature` 等导出与 `index.js` 对齐。

---

### Task 3: Go SDK 验证与修复

**Files:**
- Verify: `sdk/go/client.go`
- Verify: `sdk/go/sign.go`
- Verify: `sdk/go/go.mod`
- Test: `sdk/go/client_test.go`

**Interfaces:**
- Consumes: 跨语言签名向量
- Produces: 可运行的 Go SDK 与通过的 `go test`

- [ ] **Step 1: 运行 Go 测试**

```bash
cd sdk/go && go test ./...
```

Expected: 全部 PASS；若 FAIL，记录失败项。

- [ ] **Step 2: 修复失败项**

根据测试输出修复 `sdk/go/client.go` 或 `sdk/go/sign.go` 中签名、JSON 处理或 HTTP 错误逻辑。

- [ ] **Step 3: 重新运行测试确认通过**

```bash
cd sdk/go && go test ./...
```

Expected: 全部 PASS。

---

### Task 4: Java SDK 验证与修复

**Files:**
- Verify: `sdk/java/src/main/java/com/hottol/sdk/HottolClient.java`
- Verify: `sdk/java/src/main/java/com/hottol/sdk/HottolError.java`
- Verify: `sdk/java/src/main/java/com/hottol/sdk/Json.java`
- Verify: `sdk/java/pom.xml`
- Test: `sdk/java/src/test/java/com/hottol/sdk/HottolClientTest.java`

**Interfaces:**
- Consumes: 跨语言签名向量
- Produces: 可运行的 Java SDK 与通过的测试

- [ ] **Step 1: 编译并运行 Java 测试**

```bash
cd sdk/java
javac -d target/classes src/main/java/com/hottol/sdk/*.java
javac -cp target/classes -d target/test-classes src/test/java/com/hottol/sdk/*.java
java -cp target/classes:target/test-classes com.hottol.sdk.HottolClientTest
```

Expected: 测试类运行无异常；若 FAIL，记录失败项。

- [ ] **Step 2: 修复失败项**

根据测试输出修复 `HottolClient.java`、`Json.java` 或 `HottolError.java` 中签名、JSON 解析或 HTTP 错误逻辑。

- [ ] **Step 3: 重新运行测试确认通过**

```bash
cd sdk/java
javac -d target/classes src/main/java/com/hottol/sdk/*.java
javac -cp target/classes -d target/test-classes src/test/java/com/hottol/sdk/*.java
java -cp target/classes:target/test-classes com.hottol.sdk.HottolClientTest
```

Expected: 测试类运行无异常。

---

### Task 5: PHP SDK 验证与修复

**Files:**
- Verify: `sdk/php/src/HottolClient.php`
- Verify: `sdk/php/src/HottolError.php`
- Verify: `sdk/php/composer.json`
- Test: `sdk/php/tests/test.php`

**Interfaces:**
- Consumes: 跨语言签名向量
- Produces: 可运行的 PHP SDK 与通过的 `php` 测试

- [ ] **Step 1: 运行 PHP 测试**

```bash
php sdk/php/tests/test.php
```

Expected: 输出 `PHP SDK tests passed`；若 FAIL，记录失败项。

- [ ] **Step 2: 修复失败项**

根据测试输出修复 `sdk/php/src/HottolClient.php` 中签名、JSON 序列化或 cURL 逻辑。

- [ ] **Step 3: 重新运行测试确认通过**

```bash
php sdk/php/tests/test.php
```

Expected: 输出 `PHP SDK tests passed`。

---

### Task 6: 跨语言一致性检查

**Files:**
- Verify: `sdk/python/hottol_open/client.py`
- Verify: `sdk/javascript/index.js`
- Verify: `sdk/go/client.go`
- Verify: `sdk/java/src/main/java/com/hottol/sdk/HottolClient.java`
- Verify: `sdk/php/src/HottolClient.php`

**Interfaces:**
- Consumes: Task 1–5 中修复后的各语言 SDK
- Produces: 全语言签名、便捷方法、错误类型一致

- [ ] **Step 1: 验证签名向量一致**

确认 5 种语言测试均使用同一向量并输出 `MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg==`。

- [ ] **Step 2: 验证便捷方法端点一致**

确认 `getLanguages` / `getCountries` / `getCurrencies` / `getCurrentUser` / `getUserMenu` / `sendSms` / `sendEmail` 在 5 种语言中调用路径与 `public/sdk/hottol-open-sdk.js` 一致。

- [ ] **Step 3: 验证 `HottolError` 字段一致**

确认 5 种语言均暴露 `status` / `code` / `body` 字段，语义一致。

---

### Task 7: 文档完善

**Files:**
- Modify: `sdk/README.md`
- Create/Modify: `sdk/python/README.md`
- Create/Modify: `sdk/javascript/README.md`
- Create/Modify: `sdk/php/README.md`
- Create/Modify: `sdk/java/README.md`
- Create/Modify: `sdk/go/README.md`

**Interfaces:**
- Consumes: 已验证的各语言 SDK
- Produces: 可被新开发者独立照做的快速示例与版本策略

- [ ] **Step 1: 完善 `sdk/README.md` 矩阵**

更新 SDK 矩阵表，确保语言/目录/运行环境/依赖/测试命令与实际一致。

- [ ] **Step 2: 为每语言补充独立 README**

在 `sdk/<lang>/README.md` 中提供安装、配置、示例、测试命令。

- [ ] **Step 3: 补充发布渠道与版本策略**

在 `sdk/README.md` 中说明 npm/PyPI/Go Module/Maven/Packagist 建议渠道与 SemVer 策略。

---

### Task 8: 纳入版本控制与最终验证

**Files:**
- Track: `sdk/` 全部文件
- Modify: `package.json` 或 `Makefile`
- Modify: `.gitignore`（如需）

**Interfaces:**
- Consumes: 已修复、已验证的 `sdk/`
- Produces: Git 跟踪、CI 钩子占位、全语言测试通过

- [ ] **Step 1: 将 `sdk/` 目录纳入版本控制**

确认 `sdk/` 下全部源码、测试、README 与配置文件将被版本化跟踪（不在此处执行提交命令，统一放到最终 build 提交）。

- [ ] **Step 2: 添加 CI/测试命令占位**

在 `package.json` 的 `scripts` 或 `Makefile` 中添加各语言测试命令（如 `test:sdk:python`、`test:sdk:js`、`test:sdk:go`、`test:sdk:java`、`test:sdk:php`）。

- [ ] **Step 3: 更新 `.gitignore`**

忽略 Java 构建产物（`sdk/java/target/`）等不需要提交的文件。

- [ ] **Step 4: 全语言测试最终通过**

```bash
PYTHONPATH=sdk/python python -m unittest discover -s sdk/python/tests -v
node --test sdk/javascript/test/client.test.js
cd sdk/go && go test ./...
cd sdk/java && javac -d target/classes src/main/java/com/hottol/sdk/*.java && javac -cp target/classes -d target/test-classes src/test/java/com/hottol/sdk/*.java && java -cp target/classes:target/test-classes com.hottol.sdk.HottolClientTest
php sdk/php/tests/test.php
```

Expected: 全部 PASS。

## 最终 build 提交

- 所有任务完成并通过全语言测试后，按 `impetus/reference/commit-convention.md` 执行一次 change 级 build 提交。
- 因 `issue_id` 为 null，提交动作由用户手动确认处理；本计划不自动提交。
