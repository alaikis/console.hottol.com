'use client';

// /manage/system/config — 系统配置（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 SystemConfig：系统配置列表 + 搜索（/admin/system/configure/list）
// 管理面凭据缺失时渲染 AdminCredGuard 引导态，不崩溃（AGENTS.md §6）
import { useState } from 'react';
import { useQuery } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import apis from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageSystemConfigPage() {
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);

  // 系统配置列表（对齐 v1 getTablePage → /admin/system/configure/list）
  var listQuery = useQuery({
    queryKey: ['adminSystemConfig', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.adminSystemConfigList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var configs = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'code', title: '配置标识' },
    { key: 'name', title: '配置名称' },
    { key: 'config', title: '配置内容', render: function (v) {
        var text = typeof v === 'string' ? v : (v ? JSON.stringify(v) : '-');
        return <code style={{ fontSize: 11, wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>{text}</code>;
      } },
    { key: 'service', title: '服务' },
    { key: 'version', title: '版本' },
    { key: 'system_version', title: '更新时间', render: function (v) { return fmtTime(v) } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title="系统配置" subTitle="系统设置 · 管理区" />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="系统配置"
        subTitle="系统设置 · 管理区（调用 /admin/system/configure/list）"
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
          placeholder="请输入配置名称"
          style={{ width: 220 }}
          value={keyword.name__icontains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__icontains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>搜索</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || '加载失败'}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={configs}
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
