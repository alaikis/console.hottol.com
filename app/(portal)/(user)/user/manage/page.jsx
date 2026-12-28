'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /user/manage — IAM 用户管理（'use client' 函数组件 + HeroUI + React Query）
// 对齐 extract/Services/Authorize/IAM/Users：用户列表 + 搜索 + 分页 + 重置密码操作
// API：iam/userlist（HttpPost）+ ResetUserPassword（iam/resetuserpassword）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';
import HttpPost from '@/lib/request';

export default function UserManagePage() { useI18nTick();
  var queryClient = useQueryClient();

  var [keyword, setKeyword] = useState('');
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(10);
  var confirm = useConfirm();

  // 用户列表（对齐 v1 Users GetTable → iam/userlist；分页参数用 pageNumber/pageSize，搜索用 name__icontains）
  var listQuery = useQuery({
    queryKey: ['userlist', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      if (keyword && String(keyword).trim()) para.name__icontains = String(keyword).trim();
      return HttpPost('iam/userlist', para);
    },
  });

  var users = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 重置密码（对齐 extract Users 重置密码 → iam/resetuserpassword）
  var resetMutation = useMutation({
    mutationFn: function (userId) {
      return apis.ResetUserPassword(userId);
    },
    onSuccess: function (res) {
      var inner = res && res.data && res.data.data;
      if (res && res.data && res.data.code === 200 && inner && inner.code === 200) {
        toast(inner.password ? t('密码已重置：') + inner.password : t('密码已重置'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['userlist'] });
      } else {
        toast((inner && inner.msg) || (res && res.data && res.data.msg) || t('重置失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('重置失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var onSearch = function () {
    setPage(1);
  };

  var columns = [
    { key: 'username', title: t('用户名'), render: function (v) { return v || '-' } },
    { key: 'email', title: t('邮箱'), render: function (v) { return v || '-' } },
    { key: 'phone', title: t('手机号'), render: function (v) { return v || '-' } },
    { key: 'status', title: t('状态'), render: function (v) {
        var active = v === 1 || v === 'active' || v === 'enabled';
        return (
          <span style={{ color: active ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>
            {active ? t('启用') : t('禁用')}
          </span>
        );
      } },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return v ? String(v) : '-' } },
    { key: 'actions', title: t('操作'), render: function (v, record) {
        return (
          <Button
            size="sm"
            variant="light"
            color="primary"
            onPress={function () {
              confirm.open({
                open: true,
                title: t('重置密码'),
                content: t('确定重置用户 "') + (record.username || record.id) + t('" 的密码？'),
                danger: false,
                onOk: function () { resetMutation.mutate(record.id || record.user_id); },
                onCancel: confirm.close,
                loading: resetMutation.isPending,
              });
            }}
          >
            {t("重置密码")}
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("用户管理")}
        subTitle={t("IAM 用户列表与密码管理")}
        actions={
          <Input
            placeholder={t("搜索用户名/邮箱")}
            value={keyword}
            onValueChange={setKeyword}
            onClear={function () { setKeyword(''); }}
            style={{ width: 220 }}
            endContent={
              <Button size="sm" variant="light" onPress={onSearch}>
                {t("搜索")}
              </Button>
            }
          />
        }
      />

      {listQuery.isLoading && (
        <div style={{ textAlign: 'center', padding: 40 }}>
          <Spinner size="lg" />
        </div>
      )}

      {listQuery.isError && (
        <Alert color="danger" variant="soft">
          {(listQuery.error && listQuery.error.message) || t('加载失败，请重试')}
        </Alert>
      )}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={users}
          columns={columns}
          loading={listQuery.isFetching}
          pagination={false}
          pageSize={pageSize}
        />
      )}

      {/* 客户端分页 */}
      {total > pageSize && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0' }}>
          <Button size="sm" variant="flat" isDisabled={page <= 1} onPress={function () { setPage(function (p) { return p - 1; }) }}>
            {t("上一页")}
          </Button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
            {t("第")} {page} {t("页 / 共")} {Math.ceil(total / pageSize)} {t("页")}
          </span>
          <Button size="sm" variant="flat" isDisabled={page >= Math.ceil(total / pageSize)} onPress={function () { setPage(function (p) { return p + 1; }) }}>
            {t("下一页")}
          </Button>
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
