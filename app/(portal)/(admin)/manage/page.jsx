'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// (admin) 组管理页占位（/manage 路径）— 业务页（Task 4.7）填充
export default function ManageHome() { useI18nTick();
  return (
    <div style={{ padding: 24 }}>
      <h1>{t("平台管理")}</h1>
      <p style={{ color: 'var(--text-secondary, #525252)' }}>
        {t("占位 — 管理页（Task 4.7）重写后填充")}
      </p>
    </div>
  );
}
