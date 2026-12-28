'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

import Link from 'next/link';
import { Card, CardContent, Button } from '@heroui/react';

// 404 兜底页（HeroUI）
export default function NotFoundPage() { useI18nTick();
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Card style={{ minWidth: 360 }}>
        <CardContent>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 72, margin: 0, color: 'var(--text-tertiary, #737373)' }}>404</p>
            <h2 style={{ margin: '8px 0', color: 'var(--text-primary, #171717)' }}>{t("页面不存在")}</h2>
            <p style={{ color: 'var(--text-secondary, #525252)', margin: '0 0 16px' }}>
              {t("该页面不存在或已被移除")}
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <Link href="/" style={{ textDecoration: 'none' }}>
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
