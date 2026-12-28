'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/system/audit — 审计日志（'use client' + HeroUI，对齐 v1 占位）
// v1 审计页为 ManagePlaceholder（建设中态），未调用真实 /admin/audit/log/* 端点。
// 对齐 v1：渲染「建设中」占位 + 说明 + 对应后端端点提示，不引入虚假 AdminPost 路径。
// 管理面凭据缺失时渲染 AdminCredGuard 引导态（AGENTS.md §6，不崩溃）
import { PageHeader } from '@/components/PageHeader';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';

export default function ManageAuditPage() { useI18nTick();
  var { missing } = useAdminCred();

  if (missing) {
    return (
      <div>
        <PageHeader title={t("审计日志")} subTitle={t("系统设置 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("审计日志")}
        subTitle={t("系统设置 · 管理区")}
      />
      <div
        style={{
          padding: '48px 0',
          textAlign: 'center',
          border: '1px solid var(--border, #e8e8e8)',
          borderRadius: 'var(--radius, 8px)',
          background: 'var(--bg-secondary, #fafafa)',
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '4px 12px',
            borderRadius: 4,
            background: 'var(--warning, #f59e0b)',
            color: '#fff',
            fontSize: 12,
            fontWeight: 600,
            marginBottom: 16,
          }}
        >
          {t("建设中")}
        </div>
        <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-secondary, #525252)' }}>
          {t("该管理页面正在建设中，敬请期待")}
        </div>
        <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text-tertiary, #737373)' }}>
          {t("平台操作审计日志：记录管理面敏感操作的来源 IP、操作者、结果，支持按时间/操作者/操作筛选。")}
        </div>
        <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-tertiary, #737373)' }}>
          {t("对应后端端点：/admin/audit/log/list（待 apigate 落地）")}
        </div>
      </div>
    </div>
  );
}
