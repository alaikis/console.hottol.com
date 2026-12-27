'use client';

// PageHeader — 页面标题 + 操作区包装件（替代 antd @ant-design/pro-layout 的 PageHeader）
// 57 页重写时 import PageHeader 替代 antd <PageHeader title onBack actions />
// 线性布局：标题居左、操作区居右，墨黑商务 token（unslop 克制风格）

import { Button } from '@heroui/react';

export function PageHeader({
  title,
  subTitle,
  onBack,
  actions,
  children,
  ...rest
}) {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 'var(--space-lg, 24px)',
        paddingBottom: 'var(--space-md, 16px)',
        borderBottom: '1px solid var(--border, #d4d4d4)',
        marginBottom: 'var(--space-md, 16px)',
      }}
      {...rest}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm, 8px)' }}>
        {onBack && (
          <Button
            variant="light"
            size="sm"
            onPress={onBack}
            style={{ color: 'var(--text-secondary, #525252)' }}
          >
            ← 返回
          </Button>
        )}
        <div>
          <h1 style={{ margin: 0, fontSize: 'var(--font-size-xl, 20px)', color: 'var(--text-primary, #171717)' }}>
            {title}
          </h1>
          {subTitle && (
            <p style={{ margin: '4px 0 0', fontSize: 'var(--font-size-sm, 12px)', color: 'var(--text-tertiary, #737373)' }}>
              {subTitle}
            </p>
          )}
        </div>
      </div>

      {(actions || children) && (
        <div style={{ display: 'flex', gap: 'var(--space-sm, 8px)', alignItems: 'center' }}>
          {actions}
          {children}
        </div>
      )}
    </div>
  );
}

export default PageHeader;
