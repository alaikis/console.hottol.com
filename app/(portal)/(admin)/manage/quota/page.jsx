'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/quota — 配额管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 QuotaList：配额列表 + 搜索 + 分页 + 重置用量（/admin/quota/*）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import { getQuotaList, resetQuotaUsed } from '@/lib/apis';

var RESOURCE_MAP = { sms: '短信', email: '邮件', storage: '存储', api_call: 'API调用' };

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageQuotaPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);

  // 配额列表（对齐 v1 GetTable → /admin/quota/list）
  var listQuery = useQuery({
    queryKey: ['adminQuotas', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getQuotaList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var quotas = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 重置用量（对齐 v1 handleReset → /admin/quota/reset）
  var resetMutation = useMutation({
    mutationFn: function (record) {
      return resetQuotaUsed({ tenant_id: record.tenant_id, resource: record.resource });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('重置成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminQuotas'] });
      } else {
        toast((res.data && res.data.msg) || t('重置失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('重置失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'tenant_id', title: t('租户ID') },
    { key: 'tenant_name', title: t('租户名称') },
    { key: 'resource', title: t('资源类型'), render: function (v) {
        return <span style={{ color: 'var(--primary, #1a1a1a)', fontWeight: 500 }}>{t(RESOURCE_MAP[v] || v)}</span>;
      } },
    { key: 'limit', title: t('配额上限'), render: function (v) { return v === -1 ? t('无限') : v } },
    { key: 'used', title: t('已用量') },
    { key: 'remaining', title: t('剩余'), render: function (v) { return v === -1 ? t('无限') : v } },
    { key: 'updated_at', title: t('更新时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <Button size="sm" variant="light" color="danger" onPress={function () {
            confirm.open({
              open: true,
              title: t('确认重置用量'),
              content: t('确定要重置租户「') + (row.tenant_name || row.tenant_id) + t('」的「') + t(RESOURCE_MAP[row.resource] || row.resource) + t('」配额用量吗？'),
              danger: true,
              onOk: function () { resetMutation.mutate(row); },
              onCancel: confirm.close,
              loading: resetMutation.isPending && resetMutation.variables === row,
            });
          }}>{t("重置用量")}</Button>
        );
      } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title={t("配额管理")} subTitle={t("配额管理 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("配额管理")}
        subTitle={t("按租户配置各项资源配额上限（调用 /admin/quota/list）")}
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
          dataSource={quotas}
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

      <ConfirmDialog
        open={confirm.state ? confirm.state.open : false}
        title={confirm.state ? confirm.state.title : ''}
        content={confirm.state ? confirm.state.content : ''}
        danger={confirm.state ? confirm.state.danger : false}
        loading={confirm.state ? confirm.state.loading : false}
        onOk={confirm.state ? confirm.state.onOk : null}
        onCancel={confirm.state ? confirm.state.onCancel : confirm.close}
      />
    </div>
  );
}
