'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/sms/record — 短信发送记录（'use client' + React Query + HeroUI）
// 对齐 v1 SmsRecord：发送记录列表 + 搜索 + 分页 + 状态查询
// API：apis.getSmsRecord（message/smsrecord）+ apis.getSmsRecordStatus（message/getsmssendstatus）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function SmsRecordPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);

  // 发送记录列表
  var listQuery = useQuery({
    queryKey: ['smsrecords', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.getSmsRecord(para);
    },
  });
  var records = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 状态查询（对齐 v1 → apis.getSmsRecordStatus）
  var statusMutation = useMutation({
    mutationFn: function (id) {
      return apis.getSmsRecordStatus(id);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(t('当前短信已经发送成功'), { variant: 'success' });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || t('当前短信发送失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('状态查询失败'), { variant: 'error' });
    },
  });

  var onSearch = function (params) {
    setKeyword(params || {});
    setPage(1);
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'template', title: t('发送模板'), render: function (v, row) { return row.template ? row.template.name : '-' } },
    { key: 'sign', title: t('签名'), render: function (v, row) { return row.sign ? row.sign.name : '-' } },
    { key: 'mobile', title: t('收信手机') },
    { key: 'create_at', title: t('发送时间'), render: function (v) {
        if (!v) return '-';
        var dd = new Date(v);
        return dd.toLocaleDateString() + ' ' + dd.toLocaleTimeString();
      } },
    { key: 'sent', title: t('已发送'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--danger, #ef4444)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <Button
            size="sm"
            variant="light"
            isPending={statusMutation.isPending && statusMutation.variables === row.id}
            onPress={function () { statusMutation.mutate(row.id); }}
          >
            {t("状态查询")}
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("短信发送记录")}
        subTitle={t("短信发送记录查看，发送失败原因查看")}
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
          placeholder={t("收件手机号")}
          style={{ width: 200 }}
          value={keyword.mobile || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { mobile: v }); }); }}
        />
        <Input
          placeholder={t("国际区号")}
          style={{ width: 160 }}
          value={keyword.itac || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { itac: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { onSearch(); }}>{t("快速搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={records}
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
