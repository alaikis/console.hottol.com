'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/package — 套餐管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 PackageList：套餐列表 + 搜索 + 分页 + 新增/编辑/删除/分配租户（/admin/package/*）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import {
  getPackageList, createPackage, updatePackage, deletePackage, assignPackage,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManagePackagePage() { useI18nTick();
  var queryClient = useQueryClient();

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
        toast(editCurr && editCurr.id ? t('更新成功') : t('创建成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminPackages'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  // 删除套餐（对齐 v1 handleDelete → /admin/package/delete）
  var deleteMutation = useMutation({
    mutationFn: function (id) {
      return deletePackage({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('删除成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminPackages'] });
      } else {
        toast((res.data && res.data.msg) || t('删除失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('删除失败'), { variant: 'error' });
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
        toast(t('分配成功'), { variant: 'success' });
        setAssignShow(false);
        setAssignCurr(null);
        setAssignTenant('');
        queryClient.invalidateQueries({ queryKey: ['adminPackages'] });
      } else {
        toast((res.data && res.data.msg) || t('分配失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('分配失败'), { variant: 'error' });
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
    { key: 'name', title: t('套餐名称') },
    { key: 'code', title: t('套餐编码') },
    { key: 'price', title: t('价格'), render: function (v) { return v !== null && v !== undefined ? String(v) : '-' } },
    { key: 'duration_days', title: t('时长(天)') },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              setAssignCurr(row);
              setAssignTenant('');
              setAssignShow(true);
            }}>{t("分配")}</Button>
            <Button size="sm" variant="light" color="danger" onPress={function () {
              confirm.open({
                open: true,
                title: t('确认删除'),
                content: t('确定要删除套餐「') + row.name + t('」吗？'),
                danger: true,
                onOk: function () { deleteMutation.mutate(row.id); },
                onCancel: confirm.close,
                loading: deleteMutation.isPending && deleteMutation.variables === row.id,
              });
            }}>{t("删除")}</Button>
          </span>
        );
      } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title={t("套餐管理")} subTitle={t("套餐管理 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("套餐管理")}
        subTitle={t("平台套餐 CRUD 与租户分配（调用 /admin/package/list）")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增套餐")}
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
          placeholder={t("套餐名称")}
          style={{ width: 200 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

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
          <Button size="sm" variant="flat" isDisabled={page <= 1} onPress={function () { setPage(function (p) { return p - 1; }) }}>{t("上一页")}</Button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
            {t("第")} {page} {t("页 / 共")} {Math.ceil(total / pageSize)} {t("页")}
          </span>
          <Button size="sm" variant="flat" isDisabled={page >= Math.ceil(total / pageSize)} onPress={function () { setPage(function (p) { return p + 1; }) }}>{t("下一页")}</Button>
        </div>
      )}

      {/* 新增/编辑套餐 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr ? t('编辑套餐') : t('新增套餐')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("套餐名称")} placeholder={t("请输入套餐名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <Input label={t("套餐编码")} placeholder={t("请输入套餐编码")} value={form.code || ''} onValueChange={function (v) { setField('code', v); }} />
              <Input label={t("价格")} placeholder={t("请输入价格")} value={form.price !== undefined && form.price !== null ? String(form.price) : ''} onValueChange={function (v) { setField('price', v === '' ? null : parseFloat(v)); }} />
              <Input label={t("时长(天)")} placeholder={t("请输入时长")} value={form.duration_days !== undefined ? String(form.duration_days) : ''} onValueChange={function (v) { setField('duration_days', v === '' ? null : parseInt(v, 10)); }} />
              <TextArea label={t("套餐说明")} placeholder={t("请输入套餐说明")} value={form.description || ''} onValueChange={function (v) { setField('description', v); }} rows={4} />
              <TextArea label={t("配额 JSON")} placeholder='{"sms": 1000, "email": 500}' value={form.quota_json || ''} onValueChange={function (v) { setField('quota_json', v); }} rows={4} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入套餐名称'), { variant: 'warning' }); return; }
                var payload = Object.assign({}, form);
                if (editCurr && editCurr.id) payload.id = editCurr.id;
                saveMutation.mutate(payload);
              }}
            >
              {t("确定")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 分配租户 Modal */}
      <ModalRoot isOpen={assignShow} onClose={function () { setAssignShow(false); setAssignCurr(null); }}>
        <ModalContainer>
          <ModalHeader>{t("分配租户：")}{assignCurr ? assignCurr.name : ''}</ModalHeader>
          <ModalBody>
            <Input
              label={t("租户 ID")}
              placeholder={t("请输入租户 ID")}
              value={assignTenant}
              onValueChange={setAssignTenant}
            />
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setAssignShow(false); setAssignCurr(null); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={assignMutation.isPending}
              onPress={function () {
                if (!assignTenant) { toast(t('请输入租户 ID'), { variant: 'warning' }); return; }
                assignMutation.mutate({ package_id: assignCurr.id, tenant_id: parseInt(assignTenant, 10) });
              }}
            >
              {t("分配")}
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
