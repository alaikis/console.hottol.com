"""HOTTOL Open SDK (Python) — Admin HMAC / Open Gateway / AppToken client."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import time
import urllib.error
import urllib.request
import uuid
from typing import Any, Callable, Dict, Optional, Tuple

DEFAULT_BASE_URL = "https://api.hottol.com/iam"
DEFAULT_GW_BASE_URL = "https://api.hottol.com/op"


class HottolError(Exception):
    def __init__(
        self,
        message: str = "Hottol SDK error",
        status: int = 0,
        code: Optional[int] = None,
        body: Any = None,
    ) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.body = body


def sort_object_keys(obj: Any) -> Any:
    if isinstance(obj, list):
        return [sort_object_keys(v) if isinstance(v, (dict, list)) else v for v in obj]
    if isinstance(obj, dict):
        return {k: sort_object_keys(obj[k]) if isinstance(obj[k], (dict, list)) else obj[k] for k in sorted(obj.keys())}
    return obj


def to_sign_value(v: Any) -> str:
    if v is None:
        return ""
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (dict, list)):
        return json.dumps(sort_object_keys(v), ensure_ascii=False, separators=(",", ":"))
    return str(v)


def get_signature(data: Dict[str, Any], secret: str) -> str:
    """HMAC-SHA256(secret, sorted k=v&...) -> hex -> base64."""
    raw = "&".join(f"{k}={to_sign_value(data[k])}" for k in sorted((data or {}).keys()))
    digest_hex = hmac.new(str(secret or "").encode("utf-8"), raw.encode("utf-8"), hashlib.sha256).hexdigest()
    return base64.b64encode(digest_hex.encode("utf-8")).decode("ascii")


def verify_signature(data: Dict[str, Any], signature: str, secret: str) -> bool:
    return hmac.compare_digest(get_signature(data, secret), signature)


Transport = Callable[[str, str, Dict[str, str], bytes], Tuple[int, str]]


def _urllib_transport(method: str, url: str, headers: Dict[str, str], body: bytes, timeout: float = 30.0) -> Tuple[int, str]:
    req = urllib.request.Request(url, data=body if method != "GET" else None, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8")
    except urllib.error.HTTPError as err:
        return err.code, err.read().decode("utf-8", errors="replace")
    except urllib.error.URLError as err:
        raise HottolError(str(err.reason), status=0) from err


class HottolClient:
    def __init__(
        self,
        base_url: str = DEFAULT_BASE_URL,
        gw_base_url: str = DEFAULT_GW_BASE_URL,
        key: str = "",
        secret: str = "",
        token: str = "",
        tenant_id: Any = "",
        timeout: float = 30.0,
        throw_on_error: bool = True,
        transport: Optional[Transport] = None,
    ) -> None:
        self.base_url = str(base_url or DEFAULT_BASE_URL).rstrip("/")
        self.gw_base_url = str(gw_base_url or DEFAULT_GW_BASE_URL).rstrip("/")
        self.key = key or ""
        self.secret = secret or ""
        self.token = token or ""
        self.tenant_id = tenant_id or ""
        self.timeout = timeout
        self.throw_on_error = throw_on_error
        self._transport = transport or _urllib_transport

    def set_token(self, token: str) -> "HottolClient":
        self.token = token or ""
        return self

    def set_tenant_id(self, tenant_id: Any) -> "HottolClient":
        self.tenant_id = tenant_id or ""
        return self

    def set_credentials(self, key: str, secret: str) -> "HottolClient":
        self.key = key or ""
        self.secret = secret or ""
        return self

    def sign(self, data: Dict[str, Any]) -> str:
        return get_signature(data, self.secret)

    def _headers(self, extra: Optional[Dict[str, str]] = None) -> Dict[str, str]:
        headers = {"Content-Type": "application/json"}
        if extra:
            headers.update(extra)
        if self.tenant_id:
            headers["X-Tenant-Id"] = str(self.tenant_id)
        return headers

    def _request(self, url: str, method: str, headers: Dict[str, str], payload: Any, throw_on_error: Optional[bool] = None) -> Any:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        status, text = self._transport(method, url, headers, body)
        try:
            data = json.loads(text) if text else None
        except Exception:
            data = text
        if status < 200 or status >= 300:
            msg = data.get("msg") if isinstance(data, dict) else None
            raise HottolError(msg or f"HTTP {status}", status=status, body=data)
        should_throw = self.throw_on_error if throw_on_error is None else throw_on_error
        if should_throw and isinstance(data, dict) and isinstance(data.get("code"), int) and data.get("code") != 200:
            raise HottolError(data.get("msg") or f"API error {data.get('code')}", status=status, code=data.get("code"), body=data)
        return data

    def admin_post(self, path: str, params: Dict[str, Any], throw_on_error: Optional[bool] = None) -> Any:
        if not self.key or not self.secret:
            raise HottolError("key and secret are required for admin_post")
        biz = dict(params or {})
        if not biz:
            raise HottolError("params cannot be empty")
        biz["timestamp"] = int(time.time())
        biz["nonce"] = str(uuid.uuid4())
        signature = get_signature(biz, self.secret)
        url = path if path.startswith("http") else self.base_url + (path if path.startswith("/") else "/" + path)
        headers = self._headers({"Authorization": signature})
        payload = {"key": self.key, "bizContent": json.dumps(biz, ensure_ascii=False)}
        return self._request(url, "POST", headers, payload, throw_on_error)

    def open_post(self, path: str, params: Optional[Dict[str, Any]] = None, throw_on_error: Optional[bool] = None) -> Any:
        url = path if path.startswith("http") else self.gw_base_url + (path if path.startswith("/") else "/" + path)
        return self._request(url, "POST", self._headers(), params or {}, throw_on_error)

    def post(self, path: str, params: Optional[Dict[str, Any]] = None, throw_on_error: Optional[bool] = None) -> Any:
        url = path if path.startswith("http") else self.base_url + (path if path.startswith("/") else "/" + path)
        extra = {"Authorization": f"AppToken {self.token}"} if self.token else {}
        return self._request(url, "POST", self._headers(extra), params or {}, throw_on_error)

    # 常用便捷方法
    def get_languages(self, **kwargs: Any) -> Any:
        return self.open_post("/open/language/list", {}, **kwargs)

    def get_countries(self, **kwargs: Any) -> Any:
        return self.open_post("/open/country/list", {}, **kwargs)

    def get_currencies(self, **kwargs: Any) -> Any:
        return self.open_post("/open/currency/list", {}, **kwargs)

    def get_current_user(self, **kwargs: Any) -> Any:
        return self.post("/system/user/current", {}, **kwargs)

    def get_user_menu(self, **kwargs: Any) -> Any:
        return self.post("/system/user/menu/list", {}, **kwargs)

    def send_sms(self, params: Dict[str, Any], **kwargs: Any) -> Any:
        return self.post("/merchant/sms/send", params, **kwargs)

    def send_email(self, params: Dict[str, Any], **kwargs: Any) -> Any:
        return self.post("/merchant/ses/send", params, **kwargs)
