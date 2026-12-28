'use client';

// /grant/group — 授权分组管理（'use client' + React Query + HeroUI）
// 对齐 v1 GrantGroup：分组列表 + 搜索 + 分页 + 新增/编辑分组
// API：grant/group/list / grant/group/admin
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function GrantGroupPage() {
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});

  // 分组列表（对齐 v1 getTablePage → grant/group/list）
  var listQuery = useQuery({
    queryKey: ['grantGroups', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.grantGroupList(para);
    },
  });
  var groups = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交分组（对齐 v1 handle → grant/group/admin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (editCurr && editCurr.id) para.id = editCurr.id;
      return apis.grantGroupAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        var inner = res.data.data || {};
        if (inner.code === 200 || inner.GID) {
          toast('授权分组信息维护完成', { variant: 'success' });
          setEditShow(false);
          setEditCurr(null);
          setForm({});
          queryClient.invalidateQueries({ queryKey: ['grantGroups'] });
        } else {
          toast(inner.msg || '操作失败', { variant: 'warning' });
        }
      } else {
        toast((res.data && res.data.msg) || '请求失败', { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || '请求失败', { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr(null);
    setForm({});
    setEditShow(true);
  };

  var onEdit = function (row) {
    setEditCurr(row);
    setForm({ name: row.name || '', explain: row.explain || '' });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: '分组名称' },
    { key: 'explain', title: '分组说明' },
    { key: 'actions', title: '操作', render: function (v, row) {
        return (
          <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>
            编辑
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title="授权分组管理"
        subTitle="结第三方授权进行分组，以方便不同的应用进行调用"
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            新增分组
          </Button>
        }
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
          placeholder="请输入授权分组名称关键词..."
          style={{ width: 240 }}
          value={keyword.name__icontains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__icontains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>分组搜索</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || '加载失败'}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={groups}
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

      {/* 新增/编辑分组 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); setEditCurr(null); }}>
        <ModalContainer>
          <ModalHeader>{editCurr && editCurr.id ? '编辑授权分组' : '新增授权分组'}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label="分组名称"
                placeholder="请输入授权分组名称..."
                value={form.name || ''}
                onValueChange={function (v) { setField('name', v); }}
              />
              <TextArea
                label="分组说明"
                placeholder="请输入授权分组介绍..."
                value={form.explain || ''}
                onValueChange={function (v) { setField('explain', v); }}
                rows={6}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); setEditCurr(null); }}>取消</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast('请输入分组名称', { variant: 'warning' }); return; }
                if (!form.explain) { toast('请输入分组说明', { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {editCurr && editCurr.id ? '更新分组' : '提交分组'}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
