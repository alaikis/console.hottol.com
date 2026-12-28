'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// PageHeader — 页面标题 + 操作区包装件（Linear 科技简约风）
import { Button } from '@heroui/react';

export function PageHeader({
  title,
  subTitle,
  onBack,
  actions,
  children,
  ...rest
}) { useI18nTick();
  return (
    <div className="page-header" {...rest}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm, 8px)' }}>
        {onBack && (
          <Button
            variant="light"
            size="sm"
            onPress={onBack}
            style={{ color: 'var(--text-secondary)' }}
          >
            {t("← 返回")}
          </Button>
        )}
        <div>
          <h1 className="page-header-title">{title}</h1>
          {subTitle && <p className="page-header-subtitle">{subTitle}</p>}
        </div>
      </div>

      {(actions || children) && (
        <div className="page-header-actions">
          {actions}
          {children}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
