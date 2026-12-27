'use client';

// /manage/package — 套餐管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 PackageList：套餐列表 + 搜索 + 分页 + 新增/编辑/删除/分配租户（/admin/package/*）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Button, Input, Textarea, Spinner, Alert,
  ModalRoot, ModalBody, ModalHeader, ModalContent, ModalFooter,
  SelectRoot, SelectTrigger, SelectValue, SelectPopover, SelectItem,
} from '@heroui/react';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { useToast } from '@heroui/react';
import {
  getPackageList, createPackage, updatePackage, deletePackage, assignPackage,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManagePackagePage() {
  var queryClient = useQueryClient();
  var toast = useToast();
  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});
  var [assignShow, setAssignShow] = useState(false);
  var [assignCurr, setAssignCurr] = useState(null);
  var [assignTenant, setAssignTenant] = useState('');

  // 套餐列表（对齐 v1 GetTable → /admin/package/list）
  var listQuery = useQuery({
    queryKey: ['adminPackages', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getPackageList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var packages = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 保存套餐（对齐 v1 handleModalOk → /admin/package/create|update）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      if (editCurr && editCurr.id) return updatePackage(payload);
      return createPackage(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast({ title: editCurr && editCurr.id ? '更新成功' : '创建成功', type: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminPackages'] });
      } else {
        toast({ title: (res.data && res.data.msg) || '操作失败', type: 'error' });
      }
    },
    onError: function (err) {
      toast({ title: (err && err.message) || '请求失败', type: 'error' });
    },
  });

  // 删除套餐（对齐 v1 handleDelete → /admin/package/delete）
  var deleteMutation = useMutation({
    mutationFn: function (id) {
      return deletePackage({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast({ title: '删除成功', type: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminPackages'] });
      } else {
        toast({ title: (res.data && res.data.msg) || '删除失败', type: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast({ title: (err && err.message) || '删除失败', type: 'error' });
      confirm.close();
    },
  });

  // 分配租户（对齐 v1 handleAssign → /admin/package/assign）
  var assignMutation = useMutation({
    mutationFn: function (payload) {
      return assignPackage(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast({ title: '分配成功', type: 'success' });
        setAssignShow(false);
        setAssignCurr(null);
        setAssignTenant('');
        queryClient.invalidateQueries({ queryKey: ['adminPackages'] });
      } else {
        toast({ title: (res.data && res.data.msg) || '分配失败', type: 'error' });
      }
    },
    onError: function (err) {
      toast({ title: (err && err.message) || '分配失败', type: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr(null);
    setForm({});
    setEditShow(true);
  };

  var onEdit = function (record) {
    setEditCurr(record);
    setForm({
      name: record.name,
      code: record.code,
      description: record.description,
      price: record.price,
      duration_days: record.duration_days,
      quota_json: record.quota_json,
    });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: '套餐名称' },
    { key: 'code', title: '套餐编码' },
    { key: 'price', title: '价格', render: function (v) { return v !== null && v !== undefined ? String(v) : '-' } },
    { key: 'duration_days', title: '时长(天)' },
    { key: 'created_at', title: '创建时间', render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: '操作', render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>编辑</Button>
            <Button size="sm" variant="light" onPress={function () {
              setAssignCurr(row);
              setAssignTenant('');
              setAssignShow(true);
            }}>分配</Button>
            <Button size="sm" variant="light" color="danger" onPress={function () {
              confirm.open({
                open: true,
                title: '确认删除',
                content: '确定要删除套餐「' + row.name + '」吗？',
                danger: true,
                onOk: function () { deleteMutation.mutate(row.id); },
                onCancel: confirm.close,
                loading: deleteMutation.isPending && deleteMutation.variables === row.id,
              });
            }}>删除</Button>
          </span>
        );
      } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title="套餐管理" subTitle="套餐管理 · 管理区" />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="套餐管理"
        subTitle="平台套餐 CRUD 与租户分配（调用 /admin/package/list）"
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            新增套餐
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
          placeholder="套餐名称"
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
          dataSource={packages}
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

      {/* 新增/编辑套餐 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContent>
          <ModalHeader>{editCurr ? '编辑套餐' : '新增套餐'}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="套餐名称" placeholder="请输入套餐名称" value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <Input label="套餐编码" placeholder="请输入套餐编码" value={form.code || ''} onValueChange={function (v) { setField('code', v); }} />
              <Input label="价格" placeholder="请输入价格" value={form.price !== undefined && form.price !== null ? String(form.price) : ''} onValueChange={function (v) { setField('price', v === '' ? null : parseFloat(v)); }} />
              <Input label="时长(天)" placeholder="请输入时长" value={form.duration_days !== undefined ? String(form.duration_days) : ''} onValueChange={function (v) { setField('duration_days', v === '' ? null : parseInt(v, 10)); }} />
              <Textarea label="套餐说明" placeholder="请输入套餐说明" value={form.description || ''} onValueChange={function (v) { setField('description', v); }} rows={4} />
              <Textarea label="配额 JSON" placeholder='{"sms": 1000, "email": 500}' value={form.quota_json || ''} onValueChange={function (v) { setField('quota_json', v); }} rows={4} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>取消</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast({ title: '请输入套餐名称', type: 'warning' }); return; }
                var payload = Object.assign({}, form);
                if (editCurr && editCurr.id) payload.id = editCurr.id;
                saveMutation.mutate(payload);
              }}
            >
              确定
            </Button>
          </ModalFooter>
        </ModalContent>
      </ModalRoot>

      {/* 分配租户 Modal */}
      <ModalRoot isOpen={assignShow} onClose={function () { setAssignShow(false); setAssignCurr(null); }}>
        <ModalContent>
          <ModalHeader>分配租户：{assignCurr ? assignCurr.name : ''}</ModalHeader>
          <ModalBody>
            <Input
              label="租户 ID"
              placeholder="请输入租户 ID"
              value={assignTenant}
              onValueChange={setAssignTenant}
            />
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setAssignShow(false); setAssignCurr(null); }}>取消</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={assignMutation.isPending}
              onPress={function () {
                if (!assignTenant) { toast({ title: '请输入租户 ID', type: 'warning' }); return; }
                assignMutation.mutate({ package_id: assignCurr.id, tenant_id: parseInt(assignTenant, 10) });
              }}
            >
              分配
            </Button>
          </ModalFooter>
        </ModalContent>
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
