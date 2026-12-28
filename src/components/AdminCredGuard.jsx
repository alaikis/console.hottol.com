'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// AdminCredGuard — 管理面凭据缺失引导态（替代 v1 ManagePlaceholder 的「未配置管理密钥」UI.Result）
// 管理区 AdminPost 调用在 localStorage 缺 hottol_admin_key/secret 时返回 isAdminCredentialError，
// 页面据此渲染本组件引导配置，不崩溃。

export function AdminCredGuard({ title }) { useI18nTick();
  return (
    <div style={{ padding: '48px 0', textAlign: 'center' }}>
      <div
        style={{
          display: 'inline-block',
          padding: '12px 20px',
          borderRadius: 'var(--radius, 8px)',
          border: '1px solid var(--border, #e8e8e8)',
          background: 'var(--bg-secondary, #fafafa)',
          color: 'var(--text-secondary, #525252)',
          fontSize: 14,
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 4 }}>{t("未配置管理面开发者密钥")}</div>
        <div style={{ fontSize: 12, color: 'var(--text-tertiary, #737373)' }}>
          {t("管理区接口需要管理面开发者凭据（localStorage 的 hottol_admin_key / hottol_admin_secret），配置后刷新页面即可加载真实数据。")}
        </div>
      </div>
    </div>
  );
}

export default AdminCredGuard;
