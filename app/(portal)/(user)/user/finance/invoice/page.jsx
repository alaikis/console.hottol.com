'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /user/finance/invoice — 消费记录/订单列表（'use client' + HeroUI + React Query）
// 对齐 v1 Self/Order/Orders：订单列表 + 交付/支付状态 + 分页
// API：system/order/list（pageNumber/pageSize）
import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@/lib/query';
import { Alert, Spinner } from '@heroui/react';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import HttpPost from '@/lib/request';

export default function FinanceInvoicePage() { useI18nTick();
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(10);

  var listQuery = useQuery({
    queryKey: ['orders', page, pageSize],
    queryFn: function () {
      return HttpPost('system/order/list', { pageNumber: page, pageSize: pageSize });
    },
  });

  var orders = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  var columns = [
    { key: 'orderId', title: t('订单号'), render: function (v) {
        return v ? <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{String(v)}</span> : '-';
      } },
    { key: 'transaction', title: t('交易流水'), render: function (v) {
        if (!v) return <span style={{ color: 'var(--warning)' }}>{t("尚未结算")}</span>;
        return <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{v.id || '-'}</span>;
      } },
    { key: 'fulfill', title: t('订单交付'), render: function (v, row) {
        if (!row || !row.transaction) return <span style={{ color: 'var(--text-tertiary)' }}>{t("待结算")}</span>;
        return (
          <span style={{ color: v ? 'var(--success)' : 'var(--danger)' }}>
            {v ? t('已交付') : t('未交付')}
          </span>
        );
      } },
    { key: 'create_at', title: t('下单时间'), render: function (v) {
        if (!v) return '-';
        var dd = new Date(v);
        return isNaN(dd.getTime()) ? String(v) : dd.toLocaleString();
      } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        if (!row || row.transaction) return '-';
        return (
          <Link href={'/user/finance/recharge/' + encodeURIComponent(row.orderId)} prefetch={false} style={{ color: 'var(--accent)' }}>
            {t("立即结算")}
          </Link>
        );
      } },
  ];

  return (
    <div>
      <PageHeader title={t("消费记录")} subTitle={t("订单与发票查询")} />

      {listQuery.isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>
      ) : listQuery.isError ? (
        <Alert color="danger" variant="soft">
          {(listQuery.error && listQuery.error.message) || t('加载失败，请重试')}
        </Alert>
      ) : (
        <>
          <DataGrid
            dataSource={orders}
            columns={columns}
            loading={listQuery.isFetching}
            pagination={false}
            title={t("订单列表")}
            rowKey="orderId"
          />
          {total > pageSize && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0' }}>
              <button
                disabled={page <= 1}
                onClick={function () { setPage(function (p) { return p - 1; }); }}
                style={pageBtn()}
              >
                {t("上一页")}
              </button>
              <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
                {t("第")} {page} {t("页 / 共")} {Math.ceil(total / pageSize)} {t("页")}
              </span>
              <button
                disabled={page >= Math.ceil(total / pageSize)}
                onClick={function () { setPage(function (p) { return p + 1; }); }}
                style={pageBtn()}
              >
                {t("下一页")}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function pageBtn() {
  return {
    padding: '6px 12px',
    border: '1px solid var(--border)',
    borderRadius: 7,
    background: 'var(--surface)',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    fontSize: 13,
  };
}
