'use client';

// /developer — HOTTOL 开放平台 · 开发者中心
// 统一 API/SDK 接入、能力目录、多供应商调度说明、OpenAPI 与多语言调用示例
import { useState } from 'react';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';
import { toast } from '@heroui/react';
import {
  Code2,
  KeyRound,
  MessageSquare,
  Network,
  Boxes,
  Shield,
  Copy,
  Check,
  ArrowRight,
  Terminal,
  BookOpen,
  Download,
  Layers,
  Route,
  Activity,
  CreditCard,
  Workflow,
  Server,
  ChevronRight,
} from 'lucide-react';

var API_BASE = 'https://api.hottol.com/iam';
var GW_BASE = 'https://api.hottol.com/op';
var LAKER_BASE = 'https://api.hottol.com/laker';
var SDK_URL = '/sdk/hottol-open-sdk.js';
var OPENAPI_URL = '/openapi/hottol-openapi.json';

var SNIPPETS = {
  curl: `# 公开网关接口（语言列表）
curl -X POST ${GW_BASE}/open/language/list \\
  -H 'Content-Type: application/json' \\
  -d '{}'

# 管理面签名请求（key + bizContent + HMAC）
curl -X POST ${API_BASE}/admin/alert/rule/list \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: <base64(hex(HMAC_SHA256(secret, signString)))>' \\
  -H 'X-Tenant-Id: 10001' \\
  -d '{"key":"YOUR_KEY","bizContent":"{\\"pageNumber\\":1,\\"pageSize\\":20,\\"timestamp\\":1730000000,\\"nonce\\":\\"uuid\\"}"}'`,
  js: `import '/sdk/hottol-open-sdk.js';

const client = new HottolSDK.Client({
  baseUrl: '${API_BASE}',
  gwBaseUrl: '${GW_BASE}',
  key: 'YOUR_KEY',
  secret: 'YOUR_SECRET',
  tenantId: '10001',
});

// 管理面 /admin/* 自动加 timestamp/nonce + HMAC 签名
const rules = await client.adminPost('/admin/alert/rule/list', {
  pageNumber: 1,
  pageSize: 20,
});

// 开放网关 /open/*
const languages = await client.openPost('/open/language/list', {});`,
  python: `import base64, hashlib, hmac, json, time, uuid, urllib.request

def to_sign_value(v):
    if v is None:
        return ''
    if isinstance(v, (dict, list)):
        return json.dumps(v, ensure_ascii=False, sort_keys=True, separators=(',', ':'))
    return str(v)

def sign(params, secret):
    raw = '&'.join(f'{k}={to_sign_value(params[k])}' for k in sorted(params))
    digest = hmac.new(secret.encode(), raw.encode(), hashlib.sha256).hexdigest()
    return base64.b64encode(digest.encode()).decode()

biz = {'pageNumber': 1, 'pageSize': 20, 'timestamp': int(time.time()), 'nonce': str(uuid.uuid4())}
headers = {'Content-Type': 'application/json', 'Authorization': sign(biz, 'YOUR_SECRET'), 'X-Tenant-Id': '10001'}
payload = json.dumps({'key': 'YOUR_KEY', 'bizContent': json.dumps(biz, ensure_ascii=False)}).encode()
req = urllib.request.Request('${API_BASE}/admin/alert/rule/list', data=payload, headers=headers, method='POST')
print(urllib.request.urlopen(req).read().decode())`,
  go: `package main

import (
  "bytes"
  "crypto/hmac"
  "crypto/sha256"
  "encoding/base64"
  "encoding/hex"
  "encoding/json"
  "fmt"
  "net/http"
)

func sign(raw, secret string) string {
  mac := hmac.New(sha256.New, []byte(secret))
  mac.Write([]byte(raw))
  return base64.StdEncoding.EncodeToString([]byte(hex.EncodeToString(mac.Sum(nil))))
}

func main() {
  biz := map[string]any{"pageNumber": 1, "pageSize": 20, "timestamp": 1730000000, "nonce": "uuid"}
  // signString: 参数按 key 排序后 k=v 用 & 连接（对象需递归按 key 排序后 JSON 序列化）
  body, _ := json.Marshal(map[string]any{"key": "YOUR_KEY", "bizContent": "..."})
  req, _ := http.NewRequest("POST", "${API_BASE}/admin/alert/rule/list", bytes.NewReader(body))
  req.Header.Set("Content-Type", "application/json")
  req.Header.Set("Authorization", sign("...", "YOUR_SECRET"))
  req.Header.Set("X-Tenant-Id", "10001")
  resp, _ := http.DefaultClient.Do(req)
  fmt.Println(resp.Status)
}`,
};

export default function DeveloperPlatformPage() { useI18nTick();
  var [tab, setTab] = useState('js');
  var [copied, setCopied] = useState('');

  var copyText = function (text, key) {
    var done = function () {
      setCopied(key);
      toast(i18nText('已复制'), { variant: 'success' });
      setTimeout(function () { setCopied(function (cur) { return cur === key ? '' : cur; }); }, 1600);
    };
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {});
      }
    } catch (e) {}
  };

  var endpoints = [
    { key: 'api', label: i18nText('业务 / 管理面 API'), value: API_BASE, desc: i18nText('AppToken 登录态、Admin HMAC 签名、X-Tenant-Id 租户头') },
    { key: 'gw', label: i18nText('开放网关 API'), value: GW_BASE, desc: i18nText('公开基础数据与开放能力（/open/*）') },
    { key: 'laker', label: i18nText('Laker 翻译服务'), value: LAKER_BASE, desc: i18nText('多语言翻译池与后台更新') },
  ];

  var capabilities = [
    {
      key: 'auth',
      icon: Shield,
      title: i18nText('统一授权'),
      desc: i18nText('SSO 单点登录、OAuth2/OIDC、企业 IAM/EIAM、RBAC、开发者应用与客户端密钥、HMAC 管理面鉴权。'),
      links: [
        { label: i18nText('授权集中管理'), href: '/grant/list' },
        { label: i18nText('开发者管理'), href: '/applications/authorizes' },
      ],
    },
    {
      key: 'comm',
      icon: MessageSquare,
      title: i18nText('通信服务'),
      desc: i18nText('短信签名/模板/应用、邮件域名/账户、推送通道/受众、模板与 Webhook，多供应商渠道统一接入。'),
      links: [
        { label: i18nText('短信服务'), href: '/devops/sms/home' },
        { label: i18nText('推送通道'), href: '/comm/msg-push/channel' },
      ],
    },
    {
      key: 'network',
      icon: Network,
      title: i18nText('安全网络'),
      desc: i18nText('INP 内网穿透、穿透域名、端口转发、网络终端接入，统一终端与访问管理。'),
      links: [
        { label: i18nText('穿透域名'), href: '/network/inp/domain' },
        { label: i18nText('端口转发'), href: '/network/inp/port' },
      ],
    },
    {
      key: 'ops',
      icon: Layers,
      title: i18nText('运营与异步能力'),
      desc: i18nText('多租户、套餐配额、用量计量、计费账单、告警、存储节点/桶、调度任务、报表与文件生成任务。'),
      links: [
        { label: i18nText('消费记录'), href: '/user/finance/invoice' },
        { label: i18nText('计划任务'), href: '/calc/scheduler/home' },
      ],
    },
  ];

  var providers = [
    i18nText('短信：阿里云 / 腾讯云 / 短信宝'),
    i18nText('邮件：SES 多域名账户'),
    i18nText('推送：Pushplus / 企业微信 / 邮箱 / 短信'),
    i18nText('网络：INP 终端'),
    i18nText('存储：多 Endpoint'),
  ];

  var steps = [
    { n: '01', title: i18nText('创建开发者应用'), desc: i18nText('在开发者管理创建应用，获取 AppKey / Secret 并配置回调。'), href: '/applications/authorizes', action: i18nText('去创建应用') },
    { n: '02', title: i18nText('绑定授权与通道'), desc: i18nText('在授权集中管理绑定服务授权与供应商通道，按租户与应用隔离。'), href: '/grant/list', action: i18nText('管理授权') },
    { n: '03', title: i18nText('调用统一 API'), desc: i18nText('使用 SDK 或按 HMAC 规则签名调用，统一响应信封与租户头。'), href: '#quickstart', action: i18nText('查看示例') },
  ];

  return (
    <div className="dev-page">
      {/* Hero */}
      <section className="dev-hero">
        <div className="dev-hero-main">
          <div className="dev-hero-eyebrow">
            <Code2 size={14} strokeWidth={1.75} />
            <span translate="no" data-no-translate>HOTTOL OPEN PLATFORM</span>
          </div>
          <h1 className="dev-hero-title">{i18nText('开放平台 · 开发者中心')}</h1>
          <p className="dev-hero-desc">
            {i18nText('一次接入，多云调度：统一授权、通信、安全网络与异步能力，提供统一 API / SDK / 计量计费与租户运营底座。')}
          </p>
          <div className="dev-hero-tags">
            <span className="dev-tag">{i18nText('OAuth2 / OIDC / SSO')}</span>
            <span className="dev-tag">{i18nText('HMAC 签名鉴权')}</span>
            <span className="dev-tag">{i18nText('多供应商容灾切换')}</span>
            <span className="dev-tag">{i18nText('多租户与计量计费')}</span>
          </div>
        </div>
        <div className="dev-hero-actions">
          <a href="/applications/authorizes" className="dev-btn is-primary">
            <KeyRound size={14} strokeWidth={1.75} />
            <span>{i18nText('创建应用')}</span>
            <ChevronRight size={13} strokeWidth={1.75} />
          </a>
          <a href={SDK_URL} download className="dev-btn">
            <Download size={14} strokeWidth={1.75} />
            <span>{i18nText('下载 SDK')}</span>
          </a>
          <a href={OPENAPI_URL} target="_blank" rel="noreferrer" className="dev-btn">
            <BookOpen size={14} strokeWidth={1.75} />
            <span>OpenAPI</span>
          </a>
        </div>
      </section>

      {/* 接入端点 */}
      <section className="dev-endpoints">
        {endpoints.map(function (ep) {
          var isCopied = copied === ep.key;
          return (
            <div key={ep.key} className="dev-endpoint-card">
              <div className="dev-endpoint-label">{ep.label}</div>
              <div className="dev-endpoint-row">
                <code className="dev-endpoint-url" translate="no" data-no-translate="1">{ep.value}</code>
                <button type="button" className="dev-copy-btn" aria-label={i18nText('复制')} onClick={function () { copyText(ep.value, ep.key); }}>
                  {isCopied ? <Check size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.75} />}
                </button>
              </div>
              <div className="dev-endpoint-desc">{ep.desc}</div>
            </div>
          );
        })}
      </section>

      {/* 能力目录 */}
      <section className="dev-section">
        <div className="dev-section-head">
          <div>
            <h2 className="dev-section-title">{i18nText('能力目录')}</h2>
            <p className="dev-section-sub">{i18nText('统一 API / SDK 覆盖的核心能力域')}</p>
          </div>
        </div>
        <div className="dev-cap-grid">
          {capabilities.map(function (cap) {
            var Icon = cap.icon;
            return (
              <div key={cap.key} className="dev-cap-card">
                <div className="dev-cap-icon"><Icon size={16} strokeWidth={1.75} /></div>
                <h3 className="dev-cap-title">{cap.title}</h3>
                <p className="dev-cap-desc">{cap.desc}</p>
                <div className="dev-cap-links">
                  {cap.links.map(function (l) {
                    return (
                      <a key={l.href} href={l.href} className="dev-link-inline">
                        {l.label} <ArrowRight size={12} strokeWidth={1.75} />
                      </a>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 多云调度 */}
      <section className="dev-flow-panel">
        <div className="dev-flow-head">
          <div>
            <h2 className="dev-section-title">{i18nText('多云统一接入与故障切换')}</h2>
            <p className="dev-section-sub">{i18nText('业务只接一次，底层多供应商可切换；无状态 API 支持按策略路由与失败回退，边缘/网络类需预置配置。')}</p>
          </div>
        </div>
        <div className="dev-flow">
          <div className="dev-flow-node is-accent">
            <Code2 size={15} strokeWidth={1.75} />
            <span>{i18nText('统一 API / SDK')}</span>
          </div>
          <span className="dev-flow-arrow"><ArrowRight size={14} strokeWidth={1.75} /></span>
          <div className="dev-flow-node">
            <Route size={15} strokeWidth={1.75} />
            <span>{i18nText('路由 / 健康检查 / 回退')}</span>
          </div>
          <span className="dev-flow-arrow"><ArrowRight size={14} strokeWidth={1.75} /></span>
          <div className="dev-flow-providers">
            <div className="dev-flow-node"><MessageSquare size={14} strokeWidth={1.75} /><span>Provider A</span></div>
            <div className="dev-flow-node"><MessageSquare size={14} strokeWidth={1.75} /><span>Provider B</span></div>
            <div className="dev-flow-node"><Server size={14} strokeWidth={1.75} /><span>自建 / 回退通道</span></div>
          </div>
          <span className="dev-flow-arrow"><ArrowRight size={14} strokeWidth={1.75} /></span>
          <div className="dev-flow-node">
            <CreditCard size={15} strokeWidth={1.75} />
            <span>{i18nText('计量计费 / 审计')}</span>
          </div>
        </div>
        <div className="dev-provider-chips">
          {providers.map(function (p) {
            return <span key={p} className="dev-provider-chip"><Activity size={12} strokeWidth={1.75} />{p}</span>;
          })}
        </div>
      </section>

      {/* 快速开始 */}
      <section className="dev-section" id="quickstart">
        <div className="dev-section-head">
          <div>
            <h2 className="dev-section-title">{i18nText('快速开始')}</h2>
            <p className="dev-section-sub">{i18nText('三步接入统一 API，支持多语言调用示例')}</p>
          </div>
        </div>
        <div className="dev-steps">
          {steps.map(function (st) {
            return (
              <div key={st.n} className="dev-step-card">
                <span className="dev-step-num">{st.n}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="dev-step-title">{st.title}</div>
                  <div className="dev-step-desc">{st.desc}</div>
                  <a href={st.href} className="dev-link-inline">{st.action} <ArrowRight size={12} strokeWidth={1.75} /></a>
                </div>
              </div>
            );
          })}
        </div>

        <div className="dev-code-panel">
          <div className="dev-code-tabs">
            {[
              { key: 'js', label: 'JavaScript SDK' },
              { key: 'curl', label: 'cURL' },
              { key: 'python', label: 'Python' },
              { key: 'go', label: 'Go' },
            ].map(function (t0) {
              return (
                <button
                  key={t0.key}
                  type="button"
                  className={'dev-code-tab' + (tab === t0.key ? ' is-active' : '')}
                  onClick={function () { setTab(t0.key); }}
                >
                  {t0.label}
                </button>
              );
            })}
            <button
              type="button"
              className="dev-code-copy"
              onClick={function () { copyText(SNIPPETS[tab] || '', 'code'); }}
            >
              {copied === 'code' ? <Check size={13} strokeWidth={2} /> : <Copy size={13} strokeWidth={1.75} />}
              <span>{i18nText('复制')}</span>
            </button>
          </div>
          <pre className="dev-code-block" translate="no" data-no-translate="1"><code>{SNIPPETS[tab]}</code></pre>
          <div className="dev-code-foot">
            <Terminal size={13} strokeWidth={1.75} />
            <span>{i18nText('统一响应信封：{ ok, success, code:200, data, msg, timestamp }；认证失败 code=900。')}</span>
          </div>
        </div>
      </section>

      {/* 开发者资源 */}
      <section className="dev-section">
        <div className="dev-section-head">
          <div>
            <h2 className="dev-section-title">{i18nText('开发者资源')}</h2>
            <p className="dev-section-sub">{i18nText('应用、客户端、授权与文档入口')}</p>
          </div>
        </div>
        <div className="dev-resource-grid">
          {[
            { label: i18nText('应用管理'), desc: i18nText('查看与管理已接入应用'), href: '/applications/list', icon: Boxes },
            { label: i18nText('客户端管理'), desc: i18nText('OAuth2 客户端与密钥'), href: '/applications/clients', icon: KeyRound },
            { label: i18nText('授权分组'), desc: i18nText('按业务域分组管理授权'), href: '/grant/group', icon: Shield },
            { label: i18nText('多语言列表'), desc: 'POST /open/language/list', href: GW_BASE + '/open/language/list', icon: Workflow },
          ].map(function (r) {
            var Icon = r.icon;
            return (
              <a key={r.href} href={r.href} className="dev-resource-card">
                <span className="dev-resource-icon"><Icon size={15} strokeWidth={1.75} /></span>
                <span style={{ minWidth: 0 }}>
                  <span className="dev-resource-title">{r.label}</span>
                  <span className="dev-resource-desc">{r.desc}</span>
                </span>
                <ChevronRight size={13} strokeWidth={1.75} className="dev-resource-arrow" />
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
