'use client';

// /manage/developer — 开发者应用管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 DeveloperList：OAuth2 应用 CRUD + 密钥轮转 + 限流配置（/admin/developer/app/*）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import {
  getDeveloperAppList, createDeveloperApp, rotateDeveloperSecret, setDeveloperRateLimit,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageDeveloperPage() {
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});
  var [rotateShow, setRotateShow] = useState(false);
  var [rotateCurr, setRotateCurr] = useState(null);

  // 应用列表（对齐 v1 GetTable → /admin/developer/app/list）
  var listQuery = useQuery({
    queryKey: ['adminDeveloperApps', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getDeveloperAppList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var apps = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 新增应用（对齐 v1 handleCreate → /admin/developer/app/create）
  var createMutation = useMutation({
    mutationFn: function (payload) {
      return createDeveloperApp(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast('创建成功', { variant: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminDeveloperApps'] });
      } else {
        toast((res.data && res.data.msg) || '创建失败', { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || '创建失败', { variant: 'error' });
    },
  });

  // 密钥轮转（对齐 v1 handleRotateOk → /admin/developer/app/rotate）
  var rotateMutation = useMutation({
    mutationFn: function (appId) {
      return rotateDeveloperSecret({ app_id: appId });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast('密钥轮转成功，新密钥已生成', { variant: 'success' });
        setRotateShow(false);
        setRotateCurr(null);
        queryClient.invalidateQueries({ queryKey: ['adminDeveloperApps'] });
      } else {
        toast((res.data && res.data.msg) || '轮转失败', { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || '轮转失败', { variant: 'error' });
    },
  });

  // 设置限流（对齐 v1 handleSetRateLimit → /admin/developer/app/rate_limit）
  var rateLimitMutation = useMutation({
    mutationFn: function (vars) {
      return setDeveloperRateLimit({ app_id: vars.record.id, rate_limit: vars.limit });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast('限流配置成功', { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminDeveloperApps'] });
      } else {
        toast((res.data && res.data.msg) || '配置失败', { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || '配置失败', { variant: 'error' });
      confirm.close();
    },
  });

  var onNew = function () {
    setEditCurr(null);
    setForm({});
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: '应用名称' },
    { key: 'client_id', title: 'Client ID', render: function (v) {
        return <code style={{ fontSize: 11, background: 'var(--bg-tertiary, #f2f2f2)', padding: '2px 6px', borderRadius: 4 }}>{v}</code>;
      } },
    { key: 'rate_limit', title: '限流(QPS)' },
    { key: 'created_at', title: '创建时间', render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: '操作', render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () {
              setRotateCurr(row);
              setRotateShow(true);
            }}>密钥轮转</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: '设置限流：' + row.name,
                content: '当前限流：' + (row.rate_limit || '未设置') + '，输入新的 QPS 限流值（0 表示不限）。',
                danger: false,
                onOk: function () { rateLimitMutation.mutate({ record: row, limit: 0 }); },
                onCancel: confirm.close,
                loading: rateLimitMutation.isPending,
              });
            }}>设置限流</Button>
          </span>
        );
      } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title="开发者应用" subTitle="开发者应用 · 管理区" />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="开发者应用管理"
        subTitle="平台级 OAuth2 应用管理：密钥轮转、限流配置（调用 /admin/developer/app/list）"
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
        <Input
          placeholder="应用名称"
          style={{ width: 200 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>搜索</Button>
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

      {/* 新增应用 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>新增应用</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="应用名称" placeholder="请输入应用名称" value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <TextArea label="应用说明" placeholder="请输入应用说明" value={form.description || ''} onValueChange={function (v) { setField('description', v); }} rows={4} />
              <Input label="回调地址" placeholder="如 https://example.com/callback" value={form.redirect_uri || ''} onValueChange={function (v) { setField('redirect_uri', v); }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>取消</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={createMutation.isPending}
              onPress={function () {
                if (!form.name) { toast('请输入应用名称', { variant: 'warning' }); return; }
                createMutation.mutate(form);
              }}
            >
              创建
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 密钥轮转 Modal */}
      <ModalRoot isOpen={rotateShow} onClose={function () { setRotateShow(false); setRotateCurr(null); }}>
        <ModalContainer>
          <ModalHeader>密钥轮转：{rotateCurr ? rotateCurr.name : ''}</ModalHeader>
          <ModalBody>
            <div style={{ padding: 12, color: 'var(--text-secondary, #525252)', fontSize: 13 }}>
              轮转将生成新的 Client Secret，旧密钥立即失效。请确认已妥善保存当前密钥。
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setRotateShow(false); setRotateCurr(null); }}>取消</Button>
            <Button
              size="sm"
              variant="solid"
              color="danger"
              isPending={rotateMutation.isPending}
              onPress={function () { rotateMutation.mutate(rotateCurr.id); }}
            >
              轮转密钥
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
