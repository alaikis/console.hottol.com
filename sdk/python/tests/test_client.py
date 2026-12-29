import json
import unittest

from hottol_open import HottolClient, HottolError, get_signature


class MockTransport:
    def __init__(self, status=200, body=None):
        self.status = status
        self.body = body if body is not None else {"code": 200, "data": {}}
        self.calls = []

    def __call__(self, method, url, headers, body):
        self.calls.append({"method": method, "url": url, "headers": headers, "body": body})
        return self.status, json.dumps(self.body)


class HottolClientTest(unittest.TestCase):
    def test_signature_cross_language_vector(self):
        sig = get_signature({"b": "2", "a": {"y": 1, "x": [True, "hi"]}}, "test-secret")
        self.assertEqual(sig, "MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg==")

    def test_admin_post(self):
        transport = MockTransport(200, {"code": 200, "data": {"id": 1}})
        client = HottolClient(base_url="https://api.hottol.com/iam", key="test-key", secret="test-secret", tenant_id="10001", transport=transport)
        res = client.admin_post("/admin/alert/rule/list", {"pageNumber": 1})
        self.assertEqual(res["code"], 200)
        call = transport.calls[0]
        self.assertEqual(call["url"], "https://api.hottol.com/iam/admin/alert/rule/list")
        self.assertEqual(call["headers"]["X-Tenant-Id"], "10001")
        payload = json.loads(call["body"].decode("utf-8"))
        self.assertEqual(payload["key"], "test-key")
        biz = json.loads(payload["bizContent"])
        self.assertEqual(biz["pageNumber"], 1)
        self.assertIsInstance(biz["timestamp"], int)
        self.assertTrue(biz["nonce"])
        self.assertEqual(call["headers"]["Authorization"], get_signature(biz, "test-secret"))

    def test_open_post_and_business_post(self):
        transport = MockTransport(200, {"code": 200, "data": [{"code": "zh-CN"}]})
        client = HottolClient(token="app-token", tenant_id=1, transport=transport)
        res = client.get_languages()
        self.assertEqual(res["code"], 200)
        self.assertEqual(transport.calls[0]["url"], "https://api.hottol.com/op/open/language/list")
        client.get_current_user()
        self.assertEqual(transport.calls[1]["headers"]["Authorization"], "AppToken app-token")
        self.assertEqual(transport.calls[1]["url"], "https://api.hottol.com/iam/system/user/current")

    def test_business_error_raises(self):
        transport = MockTransport(200, {"code": 406, "msg": "bad", "data": None})
        client = HottolClient(transport=transport)
        with self.assertRaises(HottolError) as ctx:
            client.open_post("/open/country/list", {})
        self.assertEqual(ctx.exception.code, 406)


if __name__ == "__main__":
    unittest.main()
