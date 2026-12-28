'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/rbac — RBAC 权限（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 RbacList：角色 CRUD + 权限分配（/admin/rbac/role/* / /admin/rbac/permission/*）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, Checkbox } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import {
  getRoleList, createRole, updateRole, deleteRole, getPermissionList, bindRolePermission,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageRbacPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});
  var [bindShow, setBindShow] = useState(false);
  var [bindCurr, setBindCurr] = useState(null);
  var [bindChecked, setBindChecked] = useState([]);

  // 角色列表（对齐 v1 GetRoleTable → /admin/rbac/role/list）
  var roleQuery = useQuery({
    queryKey: ['adminRoles', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getRoleList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var roles = (roleQuery.data && roleQuery.data.data && roleQuery.data.data.data) || [];
  var total = (roleQuery.data && roleQuery.data.data && roleQuery.data.data.total) || 0;

  // 权限列表（对齐 v1 GetPermList → /admin/rbac/permission/list）
  var permQuery = useQuery({
    queryKey: ['adminPerms'],
    queryFn: function () {
      return getPermissionList({ pageSize: 500 });
    },
    enabled: hasCred,
    retry: false,
  });
  var perms = (permQuery.data && permQuery.data.data && permQuery.data.data.data) || [];

  // 保存角色（对齐 v1 handleModalOk → /admin/rbac/role/create|update）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      if (editCurr && editCurr.id) return updateRole(payload);
      return createRole(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(editCurr && editCurr.id ? t('更新成功') : t('创建成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminRoles'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  // 删除角色（对齐 v1 handleDelete → /admin/rbac/role/delete）
  var deleteMutation = useMutation({
    mutationFn: function (id) {
      return deleteRole({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('删除成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminRoles'] });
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

  // 绑定权限（对齐 v1 handleBindOk → /admin/rbac/role/permission/bind）
  var bindMutation = useMutation({
    mutationFn: function (payload) {
      return bindRolePermission(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('权限分配成功'), { variant: 'success' });
        setBindShow(false);
        setBindCurr(null);
        setBindChecked([]);
        queryClient.invalidateQueries({ queryKey: ['adminRoles'] });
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
    setForm({ name: record.name, description: record.description });
    setEditShow(true);
  };

  var openBind = function (record) {
    setBindCurr(record);
    setBindChecked([]);
    setBindShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('角色名称') },
    { key: 'description', title: t('描述') },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () { openBind(row); }}>{t("分配权限")}</Button>
            <Button size="sm" variant="light" color="danger" onPress={function () {
              confirm.open({
                open: true,
                title: t('确认删除'),
                content: t('确定要删除角色「') + row.name + t('」吗？关联用户将失去该角色权限。'),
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
        <PageHeader title={t("RBAC 权限")} subTitle={t("RBAC 权限 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("RBAC 权限管理")}
        subTitle={t("角色 CRUD + 权限分配（调用 /admin/rbac/role/list）")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增角色")}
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
          placeholder={t("角色名称")}
          style={{ width: 200 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {roleQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {roleQuery.isError && <Alert color="danger" variant="soft">{(roleQuery.error && roleQuery.error.message) || t('加载失败')}</Alert>}

      {!roleQuery.isLoading && !roleQuery.isError && (
        <DataGrid
          dataSource={roles}
          columns={columns}
          loading={roleQuery.isFetching}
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

      {/* 新增/编辑角色 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr ? t('编辑角色') : t('新增角色')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("角色名称")} placeholder={t("请输入角色名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <Input label={t("角色描述")} placeholder={t("请输入角色描述")} value={form.description || ''} onValueChange={function (v) { setField('description', v); }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入角色名称'), { variant: 'warning' }); return; }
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

      {/* 分配权限 Modal */}
      <ModalRoot isOpen={bindShow} onClose={function () { setBindShow(false); setBindCurr(null); }}>
        <ModalContainer>
          <ModalHeader>{t("分配权限：")}{bindCurr ? bindCurr.name : ''}</ModalHeader>
          <ModalBody>
            {permQuery.isLoading ? (
              <div style={{ textAlign: 'center', padding: 20 }}><Spinner size="md" /></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 360, overflowY: 'auto' }}>
                {perms.map(function (p) {
                  return (
                    <Checkbox
                      key={p.id}
                      isSelected={bindChecked.indexOf(p.id) !== -1}
                      onValueChange={function (sel) {
                        setBindChecked(function (list) {
                          var next = list.slice();
                          if (sel) { if (next.indexOf(p.id) === -1) next.push(p.id); }
                          else { next.splice(next.indexOf(p.id), 1); }
                          return next;
                        });
                      }}
                    >
                      <span style={{ fontSize: 13 }}>{p.name} <small style={{ color: 'var(--text-tertiary, #737373)' }}>({p.code})</small></span>
                    </Checkbox>
                  );
                })}
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setBindShow(false); setBindCurr(null); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={bindMutation.isPending}
              onPress={function () {
                bindMutation.mutate({ role_id: bindCurr.id, permission_ids: bindChecked });
              }}
            >
              {t("保存分配")}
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
