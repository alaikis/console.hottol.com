'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/org/member — 成员管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 OrgMember：成员列表 + 搜索 + 分页 + 调动部门 + 启用/停用（/admin/org/member/*）
// 管理面凭据缺失时渲染 AdminCredGuard 引导态，不崩溃（AGENTS.md §6）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { Input, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import { getMemberList, moveMember, disableMember } from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageOrgMemberPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);

  // 成员列表（对齐 v1 GetTable → /admin/org/member/list）
  var listQuery = useQuery({
    queryKey: ['adminMembers', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getMemberList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var members = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 调动部门（对齐 v1 handleMove → /admin/org/member/move）
  var moveMutation = useMutation({
    mutationFn: function (vars) {
      return moveMember({ id: vars.record.id, dept_id: vars.deptId });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('调动成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminMembers'] });
      } else {
        toast((res.data && res.data.msg) || t('调动失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('调动失败'), { variant: 'error' });
      confirm.close();
    },
  });

  // 启用/停用（对齐 v1 handleDisable → /admin/org/member/disable）
  var disableMutation = useMutation({
    mutationFn: function (vars) {
      return disableMember({ id: vars.record.id, status: vars.newStatus });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('操作成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminMembers'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('操作失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'username', title: t('用户名') },
    { key: 'real_name', title: t('姓名') },
    { key: 'email', title: t('邮箱') },
    { key: 'phone', title: t('手机号') },
    { key: 'dept_name', title: t('所属部门') },
    { key: 'status', title: t('状态'), render: function (v) {
        var active = v === 1;
        return <span style={{ color: active ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{active ? t('启用') : t('停用')}</span>;
      } },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: t('调动部门'),
                content: t('目标部门：研发部（100）'),
                danger: false,
                onOk: function () { moveMutation.mutate({ record: row, deptId: '100' }); },
                onCancel: confirm.close,
                loading: moveMutation.isPending,
              });
            }}>{t("调动")}</Button>
            <Button size="sm" variant="light" color={row.status === 1 ? 'danger' : 'primary'} onPress={function () {
              confirm.open({
                open: true,
                title: row.status === 1 ? t('确认停用') : t('确认启用'),
                content: t('确定要') + (row.status === 1 ? t('停用') : t('启用')) + t('成员「') + row.username + t('」吗？'),
                danger: row.status === 1,
                onOk: function () { disableMutation.mutate({ record: row, newStatus: row.status === 1 ? 0 : 1 }); },
                onCancel: confirm.close,
                loading: disableMutation.isPending,
              });
            }}>{row.status === 1 ? t('停用') : t('启用')}</Button>
          </span>
        );
      } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title={t("成员管理")} subTitle={t("成员管理 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("成员管理")}
        subTitle={t("成员管理 · 管理区（调用 /admin/org/member/list）")}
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
          placeholder={t("用户名")}
          style={{ width: 180 }}
          value={keyword.username__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { username__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={members}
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
