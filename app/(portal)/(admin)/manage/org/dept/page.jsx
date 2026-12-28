'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/org/dept — 部门管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 OrgDept：树形组织架构 + 新增/编辑/删除部门（/admin/org/dept/*）
// 管理面凭据缺失时渲染 AdminCredGuard 引导态，不崩溃（AGENTS.md §6）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import { getDeptList, createDept, updateDept, deleteDept } from '@/lib/apis';

export default function ManageOrgDeptPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});

  // 部门列表（对齐 v1 GetTable → /admin/org/dept/list）
  var listQuery = useQuery({
    queryKey: ['adminDepts'],
    queryFn: function () {
      return getDeptList({ pageSize: 200 });
    },
    enabled: hasCred,
    retry: false,
  });
  var depts = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var flatDepts = [];
  (function walk(items) {
    (items || []).forEach(function (i) {
      flatDepts.push(i);
      if (i.children && i.children.length > 0) walk(i.children);
    });
  })(depts);

  // 保存部门（对齐 v1 handleModalOk → /admin/org/dept/create|update）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      if (editCurr && editCurr.id) return updateDept(payload);
      return createDept(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(editCurr && editCurr.id ? t('更新成功') : t('创建成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminDepts'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  // 删除部门（对齐 v1 handleDelete → /admin/org/dept/delete）
  var deleteMutation = useMutation({
    mutationFn: function (id) {
      return deleteDept({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('删除成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminDepts'] });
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

  var onNew = function () {
    setEditCurr(null);
    setForm({ parent_id: null, sort: 0 });
    setEditShow(true);
  };

  var onEdit = function (record) {
    setEditCurr(record);
    setForm({ name: record.name, parent_id: record.parent_id || null, sort: record.sort || 0 });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  if (missing) {
    return (
      <div>
        <PageHeader title={t("部门管理")} subTitle={t("组织架构 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  // 树形渲染（对齐 v1 renderTree）
  var renderTree = function (items) {
    return (items || []).map(function (item) {
      var hasChildren = item.children && item.children.length > 0;
      return (
        <div key={item.id} style={{ marginLeft: hasChildren ? 0 : 12 }}>
          <div
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px',
              borderBottom: '1px solid var(--border, #f0f0f0)', fontSize: 13,
            }}
          >
            <span style={{ fontWeight: 500, flex: 1 }}>{item.name}</span>
            <span style={{ fontSize: 11, color: 'var(--text-tertiary, #737373)' }}>#{item.id}</span>
            <Button size="sm" variant="light" onPress={function () { onEdit(item); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" color="danger" onPress={function () {
              confirm.open({
                open: true,
                title: t('确认删除'),
                content: t('确定要删除部门「') + item.name + t('」吗？下级部门将一并删除。'),
                danger: true,
                onOk: function () { deleteMutation.mutate(item.id); },
                onCancel: confirm.close,
                loading: deleteMutation.isPending && deleteMutation.variables === item.id,
              });
            }}>{t("删除")}</Button>
          </div>
          {hasChildren && (
            <div style={{ marginLeft: 20, borderLeft: '1px solid var(--border, #e8e8e8)', paddingLeft: 8 }}>
              {renderTree(item.children)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div>
      <PageHeader
        title={t("部门管理")}
        subTitle={t("组织架构 · 管理区（调用 /admin/org/dept/list）")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增部门")}
          </Button>
        }
      />

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <div style={{ border: '1px solid var(--border, #e8e8e8)', borderRadius: 'var(--radius, 8px)', overflow: 'hidden' }}>
          {renderTree(depts)}
        </div>
      )}

      {/* 新增/编辑部门 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr ? t('编辑部门') : t('新增部门')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("部门名称")} placeholder={t("请输入部门名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot
                label={t("上级部门")}
                placeholder={t("顶级部门")}
                selectedKey={form.parent_id ? String(form.parent_id) : null}
                onSelectionChange={function (s) { setField('parent_id', s === 'all' ? null : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {flatDepts.map(function (d) {
                    return <ListBox.Item key={d.id} id={String(d.id)}>{d.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <Input
                label={t("排序")}
                placeholder={t("排序（0 起）")}
                value={form.sort !== undefined ? String(form.sort) : '0'}
                onValueChange={function (v) { setField('sort', v === '' ? 0 : parseInt(v, 10)); }}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入部门名称'), { variant: 'warning' }); return; }
                var payload = { name: form.name, parent_id: form.parent_id || null, sort: form.sort || 0 };
                if (editCurr && editCurr.id) payload.id = editCurr.id;
                saveMutation.mutate(payload);
              }}
            >
              {t("确定")}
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
