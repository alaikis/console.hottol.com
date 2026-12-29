<?php

declare(strict_types=1);

namespace Hottol\OpenSdk;

/**
 * HOTTOL Open SDK (PHP) — Admin HMAC / Open Gateway / AppToken client.
 */
class HottolClient
{
    public const DEFAULT_BASE_URL = 'https://api.hottol.com/iam';
    public const DEFAULT_GW_BASE_URL = 'https://api.hottol.com/op';

    public string $baseUrl;
    public string $gwBaseUrl;
    public string $key;
    public string $secret;
    public string $token;
    public string $tenantId;
    public float $timeout;
    public bool $throwOnError;
    /** @var callable|null */
    private $transport;

    public function __construct(array $options = [])
    {
        $this->baseUrl = rtrim((string)($options['baseUrl'] ?? self::DEFAULT_BASE_URL), '/');
        $this->gwBaseUrl = rtrim((string)($options['gwBaseUrl'] ?? self::DEFAULT_GW_BASE_URL), '/');
        $this->key = (string)($options['key'] ?? '');
        $this->secret = (string)($options['secret'] ?? '');
        $this->token = (string)($options['token'] ?? '');
        $this->tenantId = (string)($options['tenantId'] ?? '');
        $this->timeout = (float)($options['timeout'] ?? 30.0);
        $this->throwOnError = (bool)($options['throwOnError'] ?? true);
        $this->transport = $options['transport'] ?? null;
    }

    public function setToken(string $token): self
    {
        $this->token = $token;
        return $this;
    }

    public function setTenantId(string|int $tenantId): self
    {
        $this->tenantId = (string)$tenantId;
        return $this;
    }

    public function setCredentials(string $key, string $secret): self
    {
        $this->key = $key;
        $this->secret = $secret;
        return $this;
    }

    public function sign(array $data): string
    {
        return self::getSignature($data, $this->secret);
    }

    public static function sortObjectKeys(mixed $value): mixed
    {
        if (is_array($value)) {
            $isList = array_is_list($value);
            if ($isList) {
                return array_map([self::class, 'sortObjectKeys'], $value);
            }
            ksort($value);
            foreach ($value as $k => $v) {
                $value[$k] = self::sortObjectKeys($v);
            }
            return $value;
        }
        return $value;
    }

    public static function toSignValue(mixed $value): string
    {
        if ($value === null) {
            return '';
        }
        if (is_bool($value)) {
            return $value ? 'true' : 'false';
        }
        if (is_array($value)) {
            return (string)json_encode(
                self::sortObjectKeys($value),
                JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
            );
        }
        return (string)$value;
    }

    public static function getSignature(array $data, string $secret): string
    {
        $keys = array_keys($data);
        sort($keys, SORT_STRING);
        $parts = [];
        foreach ($keys as $k) {
            $parts[] = $k . '=' . self::toSignValue($data[$k]);
        }
        $raw = implode('&', $parts);
        $hex = hash_hmac('sha256', $raw, $secret);
        return base64_encode($hex);
    }

    public static function verifySignature(array $data, string $signature, string $secret): bool
    {
        return hash_equals(self::getSignature($data, $secret), $signature);
    }

    private function headers(array $extra = []): array
    {
        $headers = array_merge(['Content-Type' => 'application/json'], $extra);
        if ($this->tenantId !== '') {
            $headers['X-Tenant-Id'] = $this->tenantId;
        }
        return $headers;
    }

    private function request(string $method, string $url, array $headers, mixed $payload, ?bool $throwOnError = null): mixed
    {
        $body = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($this->transport) {
            [$status, $text] = ($this->transport)($method, $url, $headers, $body);
        } else {
            $ch = curl_init($url);
            curl_setopt_array($ch, [
                CURLOPT_CUSTOMREQUEST => $method,
                CURLOPT_POSTFIELDS => $body,
                CURLOPT_HTTPHEADER => array_map(
                    fn($k, $v) => $k . ': ' . $v,
                    array_keys($headers),
                    array_values($headers)
                ),
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_TIMEOUT => (int)$this->timeout,
            ]);
            $text = curl_exec($ch);
            $status = (int)curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
            $err = curl_error($ch);
            curl_close($ch);
            if ($text === false) {
                throw new HottolError($err ?: 'Network error', 0);
            }
        }
        $data = $text ? json_decode($text, true) : null;
        if ($data === null && $text) {
            $data = $text;
        }
        if ($status < 200 || $status >= 300) {
            $msg = is_array($data) && isset($data['msg']) ? (string)$data['msg'] : ('HTTP ' . $status);
            throw new HottolError($msg, $status, null, $data);
        }
        $shouldThrow = $throwOnError ?? $this->throwOnError;
        if ($shouldThrow && is_array($data) && isset($data['code']) && is_int($data['code']) && $data['code'] !== 200) {
            $msg = isset($data['msg']) ? (string)$data['msg'] : ('API error ' . $data['code']);
            throw new HottolError($msg, $status, $data['code'], $data);
        }
        return $data;
    }

    public function adminPost(string $path, array $params = [], ?bool $throwOnError = null): mixed
    {
        if ($this->key === '' || $this->secret === '') {
            throw new HottolError('key and secret are required for adminPost');
        }
        if (count($params) === 0) {
            throw new HottolError('params cannot be empty');
        }
        $biz = $params;
        $biz['timestamp'] = time();
        $biz['nonce'] = bin2hex(random_bytes(16));
        $signature = self::getSignature($biz, $this->secret);
        $url = preg_match('#^https?://#', $path) ? $path : $this->baseUrl . ($path[0] === '/' ? $path : '/' . $path);
        return $this->request(
            'POST',
            $url,
            $this->headers(['Authorization' => $signature]),
            ['key' => $this->key, 'bizContent' => json_encode($biz, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)],
            $throwOnError
        );
    }

    public function openPost(string $path, array $params = [], ?bool $throwOnError = null): mixed
    {
        $url = preg_match('#^https?://#', $path) ? $path : $this->gwBaseUrl . ($path[0] === '/' ? $path : '/' . $path);
        return $this->request('POST', $url, $this->headers(), $params, $throwOnError);
    }

    public function post(string $path, array $params = [], ?bool $throwOnError = null): mixed
    {
        $url = preg_match('#^https?://#', $path) ? $path : $this->baseUrl . ($path[0] === '/' ? $path : '/' . $path);
        $extra = $this->token !== '' ? ['Authorization' => 'AppToken ' . $this->token] : [];
        return $this->request('POST', $url, $this->headers($extra), $params, $throwOnError);
    }

    public function getLanguages(?bool $throwOnError = null): mixed
    {
        return $this->openPost('/open/language/list', [], $throwOnError);
    }

    public function getCountries(?bool $throwOnError = null): mixed
    {
        return $this->openPost('/open/country/list', [], $throwOnError);
    }

    public function getCurrencies(?bool $throwOnError = null): mixed
    {
        return $this->openPost('/open/currency/list', [], $throwOnError);
    }

    public function getCurrentUser(?bool $throwOnError = null): mixed
    {
        return $this->post('/system/user/current', [], $throwOnError);
    }

    public function getUserMenu(?bool $throwOnError = null): mixed
    {
        return $this->post('/system/user/menu/list', [], $throwOnError);
    }

    public function sendSms(array $params, ?bool $throwOnError = null): mixed
    {
        return $this->post('/merchant/sms/send', $params, $throwOnError);
    }

    public function sendEmail(array $params, ?bool $throwOnError = null): mixed
    {
        return $this->post('/merchant/ses/send', $params, $throwOnError);
    }
}
