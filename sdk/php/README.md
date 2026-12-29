# HOTTOL Open SDK — PHP

零依赖 SDK（PHP 8.1+，使用 `hash_hmac` / `json` / `curl`）。

## 安装

```bash
composer require hottol/open-sdk
```

或手动 require `sdk/php/src/HottolClient.php` 与 `HottolError.php`。

## 测试

```bash
php sdk/php/tests/test.php
```

## 示例

```php
use Hottol\OpenSdk\HottolClient;

$client = new HottolClient([
    'key' => 'YOUR_KEY',
    'secret' => 'YOUR_SECRET',
    'tenantId' => '10001',
]);

// 管理面（HMAC 签名）
$rules = $client->adminPost('/admin/alert/rule/list', ['pageNumber' => 1]);

// 开放网关（公开接口）
$languages = $client->getLanguages();
```
