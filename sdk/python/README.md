# HOTTOL Open SDK — Python

零依赖 SDK（Python 3.8+，仅使用标准库 `urllib` / `hmac` / `hashlib` / `json`）。

## 安装

```bash
pip install -e sdk/python
```

或手动将 `sdk/python` 加入 `PYTHONPATH`。

## 测试

```bash
PYTHONPATH=sdk/python python -m unittest discover -s sdk/python/tests -v
```

## 示例

```python
from hottol_open import HottolClient

client = HottolClient(
    key="YOUR_KEY",
    secret="YOUR_SECRET",
    tenant_id="10001",
    token="YOUR_APP_TOKEN",
)

# 管理面（HMAC 签名）
rules = client.admin_post("/admin/alert/rule/list", {"pageNumber": 1})

# 开放网关（公开接口）
languages = client.get_languages()

# 业务接口（AppToken）
user = client.get_current_user()
```
