'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/message/record — 发送记录与统计（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 apigate /admin/message/record/list（MessageStatsController + MessageStatsService）
// 只读列表：按 channel/tenant/time/status 过滤的发送记录分页列表
import { useState } from 'react';
import { useQuery } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import {
  getMessageRecordList,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

var STATUS_BADGE = {
  pending: { bg: 'var(--bg-secondary, #f5f5f5)', fg: 'var(--text-secondary, #525252)' },
  sent: { bg: '#e8f5e9', fg: '#2e7d32' },
  failed: { bg: '#fdecea', fg: '#c62828' },
};

export default function ManageMessageRecordPage() { useI18nTick();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);

  // 发送记录列表（→ /admin/message/record/list，只读）
  var listQuery = useQuery({
    queryKey: ['adminMsgRecords', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getMessageRecordList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var rows = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'channel', title: t('通道') },
    { key: 'templateId', title: t('模板ID') },
    { key: 'receiver', title: t('接收方'), render: function (v) {
        return <span style={{ wordBreak: 'break-all' }}>{v || '-'}</span>;
      } },
    { key: 'status', title: t('状态'), render: function (v) {
        var badge = STATUS_BADGE[v] || STATUS_BADGE.pending;
        return (
          <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: 10,
            fontSize: 11, fontWeight: 500,
            background: badge.bg, color: badge.fg,
          }}>{v || '-'}</span>
        );
      } },
    { key: 'recordId', title: t('提供商记录ID'), render: function (v) { return <span style={{ wordBreak: 'break-all' }}>{v || '-'}</span>; } },
    { key: 'errorMsg', title: t('错误信息'), render: function (v) {
        return v ? <span style={{ color: '#c62828', wordBreak: 'break-all' }}>{v}</span> : '-';
      } },
    { key: 'created_at', title: t('发送时间'), render: function (v) { return fmtTime(v); } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title={t("发送记录")} subTitle={t("发送记录 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("发送记录")}
        subTitle={t("消息发送记录与统计（调用 /admin/message/record/list）")}
      />

      {/* 筛选栏 */}
      <div
        style={{
          display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap',
          padding: 'var(--space-md, 16px)', border: '1px solid var(--border, #e8e8e8)',
          borderRadius: 'var(--radius, 8px)', background: 'var(--bg-secondary, #fafafa)',
        }}
      >
        <Input
          placeholder={t("通道")}
          style={{ width: 120 }}
          value={keyword.channel__exact || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { channel__exact: v }); }); }}
        />
        <Input
          placeholder={t("状态")}
          style={{ width: 120 }}
          value={keyword.status__exact || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { status__exact: v }); }); }}
        />
        <Input
          placeholder={t("接收方")}
          style={{ width: 200 }}
          value={keyword.receiver__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { receiver__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={rows}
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
