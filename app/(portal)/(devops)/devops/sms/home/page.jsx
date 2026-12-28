'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/sms/home — 短信服务概览（占位）
// 对齐 extract routes.js /devops/sms/home → AsyncSmsHome（v1 占位页）
import { PageHeader } from '@/components/PageHeader';

export default function SmsHomePage() { useI18nTick();
  return (
    <div>
      <PageHeader
        title={t("短信服务")}
        subTitle={t("平台短信推送服务概览")}
      />
      <div
        style={{
          padding: 'var(--space-xl, 32px)',
          background: 'var(--bg-secondary, #fafafa)',
          borderRadius: 'var(--radius, 8px)',
          textAlign: 'center',
          color: 'var(--text-tertiary, #737373)',
          fontSize: 14,
        }}
      >
        {t("短信服务概览占位页。功能入口：")}
        <div style={{ marginTop: 12 }}>
          {t("签名管理 · 模板管理 · 应用管理 · 推送测试 · 发送记录")}
        </div>
      </div>
    </div>
  );
}
