'use client';

// /user/finance/invoice — 消费记录/发票列表（'use client' + HeroUI + React Query）
// 对齐 extract/Self/Order/Orders：订单/发票列表 + 状态 + 分页
// API：order/list（业务面订单列表）
// 说明：extract routes.js /user/finance/invoice → AsyncOrders（Self/Order/Orders）
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Alert, Spinner } from '@heroui/react';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import HttpPost from '@/lib/request';

export default function FinanceInvoicePage() {
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(10);

  var listQuery = useQuery({
    queryKey: ['orders', page, pageSize],
    queryFn: function () {
      return HttpPost('order/list', { page: page, pageSize: pageSize });
    },
  });

  var orders = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  var statusText = function (v) {
    switch (v) {
      case 1: case 'paid': return { text: '已支付', color: 'var(--success, #16a34a)' };
      case 2: case 'unpaid': return { text: '未支付', color: 'var(--warning, #d97706)' };
      case 3: case 'refunded': return { text: '已退款', color: 'var(--info, #2563eb)' };
      case 4: case 'cancelled': return { text: '已取消', color: 'var(--text-tertiary, #737373)' };
      default: return { text: v ? String(v) : '-', color: 'var(--text-tertiary, #737373)' };
    }
  };

  var columns = [
    { key: 'order_no', title: '订单号', render: function (v) {
        return v ? <span style={{ fontFamily: 'monospace', fontSize: 13 }}>{v}</span> : '-';
      } },
    { key: 'product_name', title: '商品/服务', render: function (v) { return v || '-' } },
    { key: 'amount', title: '金额（元）', render: function (v) {
        return v !== undefined && v !== null ? Number(v).toFixed(2) : '-';
      } },
    { key: 'status', title: '状态', render: function (v) {
        var s = statusText(v);
        return <span style={{ color: s.color }}>{s.text}</span>;
      } },
    { key: 'created_at', title: '下单时间', render: function (v) { return v ? String(v) : '-' } },
  ];

  return (
    <div>
      <PageHeader title="消费记录" subTitle="订单与发票查询" />

      {listQuery.isLoading ? (
        <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>
      ) : listQuery.isError ? (
        <Alert color="danger" variant="soft">
          {(listQuery.error && listQuery.error.message) || '加载失败，请重试'}
        </Alert>
      ) : (
        <>
          <DataGrid
            dataSource={orders}
            columns={columns}
            loading={listQuery.isFetching}
            pagination={false}
            title="订单列表"
          />
          {total > pageSize && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0' }}>
              <button
                disabled={page <= 1}
                onClick={function () { setPage(function (p) { return p - 1; }); }}
                style={pageBtn()}
              >
                上一页
              </button>
              <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
                第 {page} 页 / 共 {Math.ceil(total / pageSize)} 页
              </span>
              <button
                disabled={page >= Math.ceil(total / pageSize)}
                onClick={function () { setPage(function (p) { return p + 1; }); }}
                style={pageBtn()}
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

function pageBtn() {
  return {
    padding: '6px 12px',
    border: '1px solid var(--border, #d4d4d4)',
    borderRadius: 6,
    background: 'var(--bg-primary, #fff)',
    color: 'var(--text-secondary, #525252)',
    cursor: 'pointer',
    fontSize: 13,
  };
}
