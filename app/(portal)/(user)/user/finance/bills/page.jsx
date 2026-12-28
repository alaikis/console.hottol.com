'use client';

// /user/finance/bills — 支付记录/流水列表（'use client' + HeroUI + React Query）
// 对齐 v1 Self/Finance/Invs：流水列表 + 结算状态 + 分页
// API：system/transaction/list（pageNumber/pageSize）
import { useState } from 'react';
import { useQuery } from '@/lib/query';
import { Alert, Spinner } from '@heroui/react';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import HttpPost from '@/lib/request';

export default function FinanceBillsPage() {
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(10);

  var listQuery = useQuery({
    queryKey: ['transactions', page, pageSize],
    queryFn: function () {
      return HttpPost('system/transaction/list', { pageNumber: page, pageSize: pageSize });
    },
  });

  var bills = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  var columns = [
    { key: 'id', title: '流水号', render: function (v) {
        return v ? <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{String(v)}</span> : '-';
      } },
    { key: 'order_id', title: '订单号', render: function (v) {
        return v ? <span style={{ fontFamily: 'monospace', fontSize: 12 }}>{String(v)}</span> : '-';
      } },
    { key: 'effected', title: '结算状态', render: function (v) {
        return (
          <span style={{ color: v ? 'var(--success)' : 'var(--warning)' }}>
            {v ? '已结清' : '待支付'}
          </span>
        );
      } },
    { key: 'amount', title: '结算金额', render: function (v) {
        return v !== undefined && v !== null ? Math.abs(Number(v)).toFixed(2) : '0.00';
      } },
    { key: 'currency', title: '结算货币', render: function (v) {
        return v || 'CNY';
      } },
    { key: 'payment', title: '支付方式', render: function (v) {
        return v && v.name ? v.name : '暂无';
      } },
    { key: 'create_at', title: '结算时间', render: function (v) {
        if (!v) return '-';
        var dd = new Date(v);
        return isNaN(dd.getTime()) ? String(v) : dd.toLocaleString();
      } },
    { key: 'update_at', title: '最后更新', render: function (v) {
        if (!v) return '-';
        var dd = new Date(v);
        return isNaN(dd.getTime()) ? String(v) : dd.toLocaleString();
      } },
  ];

  return (
    <div>
      <PageHeader title="支付记录" subTitle="账单与支付流水查询" />

      {listQuery.isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>
      ) : listQuery.isError ? (
        <Alert color="danger" variant="soft">
          {(listQuery.error && listQuery.error.message) || '加载失败，请重试'}
        </Alert>
      ) : (
        <>
          <DataGrid
            dataSource={bills}
            columns={columns}
            loading={listQuery.isFetching}
            pagination={false}
            title="账单列表"
          />
          {total > pageSize && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0' }}>
              <button
                disabled={page <= 1}
                onClick={function () { setPage(function (p) { return p - 1; }); }}
                style={billBtn()}
              >
                上一页
              </button>
              <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary)' }}>
                第 {page} 页 / 共 {Math.ceil(total / pageSize)} 页
              </span>
              <button
                disabled={page >= Math.ceil(total / pageSize)}
                onClick={function () { setPage(function (p) { return p + 1; }); }}
                style={billBtn()}
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function billBtn() {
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
