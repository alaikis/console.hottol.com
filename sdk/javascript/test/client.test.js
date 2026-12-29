import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { HottolClient, HottolError, getSignature } from '../index.js';

const originalFetch = globalThis.fetch;
afterEach(function () {
  globalThis.fetch = originalFetch;
});

function mockFetch(handler) {
  globalThis.fetch = async function (url, options) {
    var result = handler(url, options);
    return {
      ok: result.status >= 200 && result.status < 300,
      status: result.status || 200,
      text: async function () { return JSON.stringify(result.body); },
    };
  };
}

describe('Hottol JavaScript SDK', function () {
  it('getSignature matches cross-language vector', async function () {
    var sig = await getSignature({ b: '2', a: { y: 1, x: [true, 'hi'] } }, 'test-secret');
    assert.equal(sig, 'MWIxZmZmODE5YTg1M2EzZWY5NGU5YTc4YTkwNGViYzA1M2M3MjEzNjFlZTdhMjFjMTc0NGQ2YzkwODA0OTc2Yg==');
  });

  it('adminPost sends key/bizContent and HMAC Authorization', async function () {
    var captured = null;
    mockFetch(function (url, options) {
      captured = { url: url, options: options };
      return { status: 200, body: { code: 200, data: { id: 1 } } };
    });
    var client = new HottolClient({
      baseUrl: 'https://api.hottol.com/iam',
      key: 'test-key',
      secret: 'test-secret',
      tenantId: '10001',
    });
    var res = await client.adminPost('/admin/alert/rule/list', { pageNumber: 1 });
    assert.equal(res.code, 200);
    assert.equal(captured.url, 'https://api.hottol.com/iam/admin/alert/rule/list');
    assert.equal(captured.options.method, 'POST');
    assert.equal(captured.options.headers['X-Tenant-Id'], '10001');
    var body = JSON.parse(captured.options.body);
    assert.equal(body.key, 'test-key');
    var biz = JSON.parse(body.bizContent);
    assert.equal(biz.pageNumber, 1);
    assert.equal(typeof biz.timestamp, 'number');
    assert.equal(typeof biz.nonce, 'string');
    assert.equal(captured.options.headers.Authorization, await getSignature(biz, 'test-secret'));
  });

  it('openPost calls gateway and returns parsed envelope', async function () {
    mockFetch(function (url, options) {
      assert.equal(url, 'https://api.hottol.com/op/open/country/list');
      assert.equal(JSON.parse(options.body).x, 1);
      return { status: 200, body: { code: 200, data: [{ code: 'CN' }] } };
    });
    var client = new HottolClient({});
    var res = await client.openPost('/open/country/list', { x: 1 });
    assert.equal(res.code, 200);
  });

  it('post uses AppToken authorization and throws HottolError on business code != 200', async function () {
    var captured = null;
    mockFetch(function (url, options) {
      captured = { url: url, options: options };
      return { status: 200, body: { code: 406, msg: 'bad', data: null } };
    });
    var client = new HottolClient({ token: 'app-token', tenantId: 1 });
    await assert.rejects(
      function () { return client.getCurrentUser(); },
      function (err) {
        return err instanceof HottolError && err.code === 406;
      }
    );
    assert.equal(captured.options.headers.Authorization, 'AppToken app-token');
  });
});
