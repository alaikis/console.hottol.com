'use client';

// /applications/list — 应用集中管理（'use client' + React Query + HeroUI）
// 对齐 v1 AppsList：应用列表 + 分页 + 新增/编辑应用（图标 URL 输入替代上传）+ 启用/禁用
// API：grant/application/list / grant/application/modify
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function ApplicationsPage() {
  var queryClient = useQueryClient();

  var confirm = useConfirm();

  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 应用列表（对齐 v1 getTablePage → grant/application/list）
  var listQuery = useQuery({
    queryKey: ['applications', page, pageSize],
    queryFn: function () {
      return apis.applicationList({ pageNumber: page, pageSize: pageSize });
    },
  });
  var apps = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交应用（对齐 v1 handle/modify → grant/application/modify）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.applicationModify(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast('应用信息处理完成', { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['applications'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || '处理失败', { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || '处理失败', { variant: 'error' });
    },
  });

  // 启用/禁用（对齐 v1 → grant/application/modify state 翻转）
  var toggleMutation = useMutation({
    mutationFn: function (row) {
      return apis.applicationModify({ id: row.id, state: !row.state });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast('状态已更新', { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['applications'] });
      } else {
        toast((res.data && res.data.msg) || '操作失败', { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || '操作失败', { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({});
    setEditShow(true);
  };

  var onEdit = function (row) {
    setEditCurr(row);
    setForm({
      name: row.name,
      intro: row.intro,
      icon: row.icon,
    });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: '应用名称' },
    { key: 'intro', title: '应用介绍', render: function (v) {
        return <span style={{ wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>{v || '-'}</span>;
      } },
    { key: 'state', title: '状态', render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? '启用' : '禁用'}</span>;
      } },
    { key: 'actions', title: '操作', render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>
              编辑
            </Button>
            <Button
              size="sm"
              variant="light"
              isPending={toggleMutation.isPending && toggleMutation.variables === row}
              onPress={function () { toggleMutation.mutate(row); }}
            >
              {row.state ? '禁用' : '启用'}
            </Button>
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title="应用集中管理"
        subTitle="相同应用拥有相同的用户体系，可实现不同的终端间 SSO 登录。如未有用户分拆需求，一个商户一个应用即可"
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            新增应用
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
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>应用搜索</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || '加载失败'}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={apps}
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

      {/* 新增/编辑应用 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>新增应用</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label="应用名称"
                placeholder="请输入应用名称..."
                value={form.name || ''}
                onValueChange={function (v) { setField('name', v); }}
              />
              <Input
                label="应用图标"
                placeholder="请输入图标图片 URL（jpeg/png）"
                description="输入图标图片 URL，支持 https 绝对地址"
                value={form.icon || ''}
                onValueChange={function (v) { setField('icon', v); }}
              />
              {form.icon && (
                <img
                  src={form.icon}
                  alt="icon"
                  style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border, #e8e8e8)' }}
                />
              )}
              <TextArea
                label="应用介绍"
                placeholder="请输入应用介绍..."
                value={form.intro || ''}
                onValueChange={function (v) { setField('intro', v); }}
                rows={5}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>取消</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast('请输入应用名称', { variant: 'warning' }); return; }
                if (!form.icon) { toast('请输入应用图标', { variant: 'warning' }); return; }
                if (!form.intro) { toast('请输入应用介绍', { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              提交应用信息
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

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
