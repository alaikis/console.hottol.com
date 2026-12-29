# HOTTOL Open SDK — Go

零依赖 SDK（Go 1.20+，仅使用标准库 `net/http` / `crypto/hmac` / `encoding/json`）。

## 使用

在你的项目中通过 Go Module 引用：

```bash
go get github.com/hottol/open-sdk-go
```

## 测试

```bash
cd sdk/go && go test ./...
```

## 示例

```go
package main

import (
    "fmt"
    hottol "github.com/hottol/open-sdk-go"
)

func main() {
    client := hottol.NewClient(hottol.ClientOptions{
        Key:      "YOUR_KEY",
        Secret:   "YOUR_SECRET",
        TenantID: "10001",
    })

    // 管理面（HMAC 签名）
    rules, _ := client.AdminPost("/admin/alert/rule/list", map[string]any{"pageNumber": 1})
    fmt.Println(rules)

    // 开放网关（公开接口）
    languages, _ := client.GetLanguages()
    fmt.Println(languages)
}
```
