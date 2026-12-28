'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/usage — 用量查询（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 UsageList：按租户+资源+日聚合的用量统计（/admin/usage/aggregate）
import { useState } from 'react';
import { useQuery } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { getUsageAggregate } from '@/lib/apis';

var RESOURCE_MAP = { sms: '短信', email: '邮件', storage: '存储', api_call: 'API调用' };

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageUsagePage() { useI18nTick();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);

  // 用量聚合（对齐 v1 GetTable → /admin/usage/aggregate）
  var listQuery = useQuery({
    queryKey: ['adminUsage', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getUsageAggregate(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var usages = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  var columns = [
    { key: 'tenant_id', title: t('租户ID') },
    { key: 'tenant_name', title: t('租户名称') },
    { key: 'resource', title: t('资源类型'), render: function (v) {
        return <span style={{ color: 'var(--primary, #1a1a1a)', fontWeight: 500 }}>{t(RESOURCE_MAP[v] || v)}</span>;
      } },
    { key: 'date', title: t('日期') },
    { key: 'amount', title: t('用量') },
    { key: 'created_at', title: t('统计时间'), render: function (v) { return fmtTime(v) } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title={t("用量查询")} subTitle={t("用量查询 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("用量查询")}
        subTitle={t("按租户+资源+日聚合的用量统计（调用 /admin/usage/aggregate）")}
      />

      {/* 搜索栏 */}
      <div
        style={{
          display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap',
          padding: 'var(--space-md, 16px)', border: '1px solid var(--border, #e8e8e8)',
          borderRadius: 'var(--radius, 8px)', background: 'var(--bg-secondary, #fafafa)',
        }}
      >
        <Input
          placeholder={t("租户名称")}
          style={{ width: 200 }}
          value={keyword.tenant_name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { tenant_name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={usages}
          columns={columns}
          loading={listQuery.isFetching}
          pagination={false}
          pageSize={pageSize}
        />
      )}

      {total > pageSize && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0' }}>
          <Button size="sm" variant="flat" isDisabled={page <= 1} onPress={function () { setPage(function (p) { return p - 1; }) }}>{t("上一页")}</Button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
            {t("第")} {page} {t("页 / 共")} {Math.ceil(total / pageSize)} {t("页")}
          </span>
          <Button size="sm" variant="flat" isDisabled={page >= Math.ceil(total / pageSize)} onPress={function () { setPage(function (p) { return p + 1; }) }}>{t("下一页")}</Button>
        </div>
      )}
    </div>
  );
}
