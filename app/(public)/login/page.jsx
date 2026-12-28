'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /login — 登录入口页（重定向 /sso）
// 与 extract/routes.js 的 /login 语义对齐（重定向到 SSO 兑换页）
import { useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

export default function LoginPage() { useI18nTick();
  var [searchParams] = useSearchParams();
  var router = useRouter();
  var redirectUrl = searchParams.get('redirectUrl') || '/';

  useEffect(function () {
    var qs = redirectUrl !== '/' ? '?redirectUrl=' + encodeURIComponent(redirectUrl) : '';
    window.location.replace('/sso' + qs);
  }, [redirectUrl, router]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <span style={{ color: 'var(--text-secondary, #525252)', fontSize: 14 }}>{t("正在跳转到登录页…")}</span>
    </div>
  );
}
