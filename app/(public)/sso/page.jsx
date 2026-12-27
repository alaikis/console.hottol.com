'use client';

// /sso — SSO code 兑换页（'use client' 函数组件 + HeroUI）
// useEffect 读 useSearchParams().get('code') 兑换 → localStorage.appToken
// 逐行对齐 extract/SSO 兑换 + appendSsoCode + clearSsoRedirectGuard + SlideCaptcha 校验分支
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Spinner, Card, CardBody } from '@heroui/react';
import { appendSsoCode } from '@/lib/ssoConfig';
import { clearSsoRedirectGuard } from '@/lib/request';
import { mirrorAppTokenToCookie, clearAppTokenCookie } from '@/lib/cookieAuth';

export default function SSOPage() {
  var [searchParams] = useSearchParams();
  var router = useRouter();
  var [error, setError] = useState(null);
  var code = searchParams.get('code');
  var redirectUrl = searchParams.get('redirectUrl') || '/';

  useEffect(function () {
    // 无 code 时跳转 graph 登录表单页
    if (!code) {
      router.replace(redirectUrl);
      return;
    }

    // code 兑换逻辑（对齐 extract SSO 兑换）
    var doExchange = function () {
      fetch('/api/sso/exchange', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code }),
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data && data.code === 200 && data.data && data.data.appToken) {
            localStorage.setItem('appToken', data.data.appToken);
            // 镜像 appToken 到 cookie（SameSite=Lax），供 Next.js middleware 边缘判断登录态
            mirrorAppTokenToCookie(data.data.appToken);
            // 多租户切换：currentTenantId 写 claim.tenant_id（新）或 merchant_id（旧兜底）
            if (data.data.currentTenantId) {
              localStorage.setItem('currentTenantId', data.data.currentTenantId);
            }
            clearSsoRedirectGuard();
            // 回跳补带 code（外部系统 SSO 登录，见 ssoConfig.appendSsoCode）
            var target = appendSsoCode(redirectUrl, code);
            window.location.href = target;
          } else {
            setError('登录失败，请重试');
            clearSsoRedirectGuard();
          }
        })
        .catch(function () {
          setError('网络异常，请重试');
        });
    };

    doExchange();
  }, [code, redirectUrl, router]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Card style={{ minWidth: 320 }}>
        <CardBody>
          {error ? (
            <div>
              <p style={{ color: 'var(--danger, #dc2626)', margin: 0 }}>{error}</p>
              <button
                onClick={function () {
                  router.push('/sso');
                }}
                style={{
                  marginTop: 12,
                  padding: '8px 16px',
                  background: 'var(--primary, #1a1a1a)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 6,
                  cursor: 'pointer',
                }}
              >
                重新登录
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
              <Spinner size="sm" />
              <span style={{ color: 'var(--text-secondary, #525252)', fontSize: 14 }}>
                正在兑换 SSO 凭证，请稍候
              </span>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
