'use client';

// /manage/system/audit — 审计日志（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 ManagePlaceholder（endpoint=/admin/audit/log/list）：
// 真实实现平台操作审计日志查询（/admin/audit/log/list + /admin/audit/log/stats）。
// 管理面凭据缺失时渲染 AdminCredGuard 引导态，不崩溃（AGENTS.md §6）
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Input, Spinner, Alert } from '@heroui/react';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { getAuditLogList, getAuditLogStats } from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageAuditPage() {
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);

  // 审计日志列表（对齐 v1 endpoint → /admin/audit/log/list）
  var listQuery = useQuery({
    queryKey: ['adminAuditLogs', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getAuditLogList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var logs = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 审计统计（对齐 v1 → /admin/audit/log/stats）
  var statsQuery = useQuery({
    queryKey: ['adminAuditStats'],
    queryFn: function () {
      return getAuditLogStats({});
    },
    enabled: hasCred,
    retry: false,
  });
  var stats = (statsQuery.data && statsQuery.data.data) || null;

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'actor', title: '操作者' },
    { key: 'action', title: '操作' },
    { key: 'resource', title: '资源' },
    { key: 'ip', title: '来源 IP' },
    { key: 'status', title: '结果', render: function (v) {
        var ok = v === 200 || v === 'success' || v === true;
        return <span style={{ color: ok ? 'var(--success, #16a34a)' : 'var(--danger, #ef4444)' }}>{ok ? '成功' : '失败'}</span>;
      } },
    { key: 'created_at', title: '操作时间', render: function (v) { return fmtTime(v) } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title="审计日志" subTitle="系统设置 · 管理区" />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="审计日志"
        subTitle="平台操作审计日志查询（调用 /admin/audit/log/list）"
      />

      {/* 统计卡片（若有统计数据） */}
      {stats && (stats.total !== undefined || stats.today !== undefined || stats.by_action !== undefined) && (
        <div style={{ display: 'flex', gap: 16, marginTop: 16, flexWrap: 'wrap' }}>
          {stats.total !== undefined && (
            <div style={{
              flex: 1, minWidth: 120, padding: 'var(--space-md, 16px)',
              border: '1px solid var(--border, #e8e8e8)', borderRadius: 'var(--radius, 8px)',
              background: 'var(--bg-secondary, #fafafa)',
            }}>
              <div style={{ fontSize: 12, color: 'var(--text-tertiary, #737373)' }}>总条数</div>
              <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--primary, #1a1a1a)' }}>{stats.total}</div>
            </div>
          )}
          {stats.today !== undefined && (
            <div style={{
              flex: 1, minWidth: 120, padding: 'var(--space-md, 16px)',
              border: '1px solid var(--border, #e8e8e8)', borderRadius: 'var(--radius, 8px)',
              background: 'var(--bg-secondary, #fafafa)',
            }}>
              <div style={{ fontSize: 12, color: 'var(--text-tertiary, #737373)' }}>今日</div>
              <div style={{ fontSize: 22, fontWeight: 600, color: 'var(--primary, #1a1a1a)' }}>{stats.today}</div>
            </div>
          )}
        </div>
      )}

      {/* 搜索栏 */}
      <div
        style={{
          display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap',
          padding: 'var(--space-md, 16px)', border: '1px solid var(--border, #e8e8e8)',
          borderRadius: 'var(--radius, 8px)', background: 'var(--bg-secondary, #fafafa)',
        }}
      >
        <Input
          placeholder="操作者"
          style={{ width: 160 }}
          value={keyword.actor__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { actor__contains: v }); }); }}
        />
        <Input
          placeholder="操作"
          style={{ width: 160 }}
          value={keyword.action__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { action__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>搜索</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || '加载失败'}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={logs}
          columns={columns}
          loading={listQuery.isFetching}
          pagination={false}
          pageSize={pageSize}
        />
      )}

      {total > pageSize && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0' }}>
          <Button size="sm" variant="flat" isDisabled={page <= 1} onPress={function () { setPage(function (p) { return p - 1; }) }}>上一页</Button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
            第 {page} 页 / 共 {Math.ceil(total / pageSize)} 页
          </span>
          <Button size="sm" variant="flat" isDisabled={page >= Math.ceil(total / pageSize)} onPress={function () { setPage(function (p) { return p + 1; }) }}>下一页</Button>
        </div>
      )}
    </div>
  );
}
