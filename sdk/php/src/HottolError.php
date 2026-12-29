<?php

declare(strict_types=1);

namespace Hottol\OpenSdk;

class HottolError extends \RuntimeException
{
    public int $status;
    public ?int $apiCode;
    public mixed $body;

    public function __construct(string $message = 'Hottol SDK error', int $status = 0, ?int $apiCode = null, mixed $body = null)
    {
        parent::__construct($message);
        $this->status = $status;
        $this->apiCode = $apiCode;
        $this->body = $body;
    }
}
