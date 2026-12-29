<?php

declare(strict_types=1);

require __DIR__ . '/../src/HottolError.php';
require __DIR__ . '/../src/HottolClient.php';

use Hottol\OpenSdk\HottolClient;
use Hottol\OpenSdk\HottolError;

function assertEq(mixed $actual, mixed $expected, string $message): void
{
    if ($actual !== $expected) {
        fwrite(STDERR, "FAIL: {$message}: expected " . var_export($expected, true) . ", got " . var_export($actual, true) . "\n");
        exit(1);
    }
}

// 1. 跨语言签名向量
$sig = HottolClient::getSignature(['b' => '2', 'a' => ['y' => 1, 'x' => [true, 'hi']]], 'test-secret');
assertEq($sig, 'MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg==', 'sign vector');

// 2. adminPost
$calls = [];
$client = new HottolClient([
    'key' => 'test-key',
    'secret' => 'test-secret',
    'tenantId' => '10001',
    'transport' => function ($method, $url, $headers, $body) use (&$calls) {
        $calls[] = compact('method', 'url', 'headers', 'body');
        return [200, json_encode(['code' => 200, 'data' => ['id' => 1]])];
    },
]);
$res = $client->adminPost('/admin/alert/rule/list', ['pageNumber' => 1]);
assertEq($res['code'], 200, 'admin code');
assertEq($calls[0]['url'], 'https://api.hottol.com/iam/admin/alert/rule/list', 'admin url');
assertEq($calls[0]['headers']['X-Tenant-Id'], '10001', 'tenant header');
$payload = json_decode($calls[0]['body'], true);
assertEq($payload['key'], 'test-key', 'key body');
$biz = json_decode($payload['bizContent'], true);
assertEq($biz['pageNumber'], 1, 'biz pageNumber');
assertEq($calls[0]['headers']['Authorization'], HottolClient::getSignature($biz, 'test-secret'), 'admin auth');

// 3. openPost + post
$client2 = new HottolClient([
    'token' => 'app-token',
    'transport' => function ($method, $url, $headers, $body) use (&$calls) {
        $calls[] = compact('method', 'url', 'headers', 'body');
        return [200, json_encode(['code' => 200, 'data' => []])];
    },
]);
$client2->getLanguages();
assertEq($calls[1]['url'], 'https://api.hottol.com/op/open/language/list', 'open url');
$client2->getCurrentUser();
assertEq($calls[2]['headers']['Authorization'], 'AppToken app-token', 'app token');

// 4. 业务错误
$client3 = new HottolClient([
    'transport' => fn() => [200, json_encode(['code' => 406, 'msg' => 'bad', 'data' => null])],
]);
try {
    $client3->getLanguages();
    fwrite(STDERR, "FAIL: expected HottolError\n");
    exit(1);
} catch (HottolError $e) {
    assertEq($e->apiCode, 406, 'api code');
}

echo "PHP SDK tests passed\n";
