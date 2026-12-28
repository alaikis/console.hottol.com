'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /no-permission — 无权限页（403 语义，HeroUI）
import Link from 'next/link';
import { Card, CardContent, Button } from '@heroui/react';

export default function NoPermissionPage() { useI18nTick();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Card style={{ minWidth: 360 }}>
        <CardContent>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 48, margin: 0, color: 'var(--text-tertiary, #737373)' }}>403</p>
            <h2 style={{ margin: '8px 0', color: 'var(--text-primary, #171717)' }}>{t("无访问权限")}</h2>
            <p style={{ color: 'var(--text-secondary, #525252)', margin: '0 0 16px' }}>
              {t("您没有访问该页面的权限，请联系管理员或返回上一页")}
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <Link href="/">
                <Button color="primary" variant="solid" size="sm">{t("返回首页")}</Button>
              </Link>
              <Button
                variant="flat"
                size="sm"
                onPress={function () { window.history.back(); }}
              >
                {t("返回上一页")}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
