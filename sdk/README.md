# HOTTOL Open SDK

HOTTOL Open Platform 多语言 SDK 集合：统一接入 HOTTOL 开放平台（管理面 HMAC 签名 / 开放网关 / AppToken 业务接口 / 多租户 `X-Tenant-Id`）。

## SDK 矩阵

| 语言 | 目录 | 运行环境 | 依赖 | 测试命令 |
|---|---|---|---|---|
| JavaScript / TypeScript | `sdk/javascript` | 浏览器 / Node 18+ | 无（Web Crypto + fetch） | `node --test sdk/javascript/test/client.test.js` |
| Python | `sdk/python` | Python 3.8+ | 无（标准库） | `PYTHONPATH=sdk/python python -m unittest discover -s sdk/python/tests -v` |
| Go | `sdk/go` | Go 1.20+ | 无（标准库） | `cd sdk/go && go test ./...` |
| Java | `sdk/java` | JDK 17+ | 无（HttpURLConnection + 手写 JSON） | `javac ... && java ... HottolClientTest`（见目录） |
| PHP | `sdk/php` | PHP 8.1+ | `ext-json`、`ext-curl` | `php sdk/php/tests/test.php` |

> 浏览器直引版本：`public/sdk/hottol-open-sdk.js`（UMD，`HottolSDK.Client`）。

## 鉴权模式

1. **Admin HMAC（管理面 `/admin/*`）**
   - 请求体：`{ key, bizContent: JSON(参数 + timestamp(秒) + nonce) }`
   - 签名：将参数按 key 字典序拼接为 `k=v&k2=v2`（对象/数组递归按 key 排序后紧凑 JSON 序列化；`null` 视为空串；布尔为 `true/false`）→ `HMAC-SHA256(secret)` → 小写 hex → 对 hex 字符串做 Base64 → 放入 `Authorization` 头。
   - 跨语言测试向量：`{a:{x:[true,"hi"],y:1},b:"2"}`, secret `test-secret` → `MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg==`
2. **AppToken（业务接口）**：`Authorization: AppToken <base64-JWT>`
3. **开放网关（`/open/*` 公开接口）**：`openPost('/open/language/list', {})` 等
4. **租户隔离**：所有请求自动携带 `X-Tenant-Id`（若已设置 `tenantId`）

## 统一约定

- 默认地址：业务/管理面 `https://api.hottol.com/iam`，开放网关 `https://api.hottol.com/op`
- 响应信封：`{ ok, success, code: 200, data, msg, timestamp }`
- 错误：HTTP 非 2xx 或 `code != 200` 抛出 `HottolError`（包含 `status / code / body`）
- 便捷方法：`getLanguages / getCountries / getCurrencies / getCurrentUser / getUserMenu / sendSms / sendEmail`

## 快速示例

### JavaScript / TypeScript

```js
import { HottolClient } from './sdk/javascript/index.js';

const client = new HottolClient({
  key: 'YOUR_KEY',
  secret: 'YOUR_SECRET',
  tenantId: '10001',
  token: 'YOUR_APP_TOKEN', // 业务接口使用
});
const rules = await client.adminPost('/admin/alert/rule/list', { pageNumber: 1 });
const languages = await client.getLanguages();
```

### Python

```python
from hottol_open import HottolClient

client = HottolClient(key="YOUR_KEY", secret="YOUR_SECRET", tenant_id="10001")
rules = client.admin_post("/admin/alert/rule/list", {"pageNumber": 1})
languages = client.get_languages()
```

### Go

```go
client := hottol.NewClient(hottol.ClientOptions{Key: "YOUR_KEY", Secret: "YOUR_SECRET", TenantID: "10001"})
res, err := client.AdminPost("/admin/alert/rule/list", map[string]any{"pageNumber": 1})
```

### Java

```java
HottolClient client = new HottolClient().key("YOUR_KEY", "YOUR_SECRET").tenantId("10001");
Map<String, Object> res = client.adminPost("/admin/alert/rule/list", Map.of("pageNumber", 1));
```

### PHP

```php
$client = new HottolClient(['key' => 'YOUR_KEY', 'secret' => 'YOUR_SECRET', 'tenantId' => '10001']);
$res = $client->adminPost('/admin/alert/rule/list', ['pageNumber' => 1]);
```

## 版本与发布规划

- 当前版本：`1.0.0`（SemVer）；变更需保持向后兼容，破坏性变更升主版本并保留旧方法。
- 建议发布渠道：npm（`@hottol/open-sdk`）、PyPI（`hottol-open-sdk`）、Go Module（`github.com/hottol/open-sdk-go`）、Maven Central（`com.hottol:hottol-open-sdk`）、Packagist（`hottol/open-sdk`）。
- 后续（Java/PHP/.NET 等）可基于 `public/openapi/hottol-openapi.json` 扩展后自动生成，SDK 只保留 HMAC/OAuth/Webhook 验签等增强逻辑。
- 安全建议：密钥只存服务端/安全环境变量，不入库不入前端；生产开启 HTTPS、最小权限、密钥轮换；Webhook 使用 `verifySignature` 验签。
