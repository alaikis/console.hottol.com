'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/statement — 账单管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 StatementList：月度账单生成、明细查询与状态管理（/admin/billing/statement/*）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, NumberField } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import {
  getStatementList, generateStatement, updateStatementStatus,
} from '@/lib/apis';

var STATUS_MAP = { 0: '草稿', 1: '待确认', 2: '已确认', 3: '已发送' };

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageStatementPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [genShow, setGenShow] = useState(false);
  var [genForm, setGenForm] = useState({});

  // 账单列表（对齐 v1 GetTable → /admin/billing/statement/list）
  var listQuery = useQuery({
    queryKey: ['adminStatements', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getStatementList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var statements = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 生成账单（对齐 v1 handleGenerateOk → /admin/billing/statement/generate）
  var generateMutation = useMutation({
    mutationFn: function (payload) {
      return generateStatement(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('账单生成成功'), { variant: 'success' });
        setGenShow(false);
        setGenForm({});
        queryClient.invalidateQueries({ queryKey: ['adminStatements'] });
      } else {
        toast((res.data && res.data.msg) || t('生成失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('生成失败'), { variant: 'error' });
    },
  });

  // 更新状态（对齐 v1 handleConfirm/MarkSent → /admin/billing/statement/status）
  var statusMutation = useMutation({
    mutationFn: function (vars) {
      return updateStatementStatus({ id: vars.record.id, status: vars.status });
    },
    onSuccess: function (res, vars) {
      if (res.data && res.data.code === 200) {
        toast(vars.status === 2 ? t('确认成功') : t('标记成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminStatements'] });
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

  var setGenField = function (key, value) {
    setGenForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'tenant_name', title: t('租户') },
    { key: 'period', title: t('账期') },
    { key: 'amount', title: t('金额') },
    { key: 'status', title: t('状态'), render: function (v) {
        var label = t(STATUS_MAP[v] || v);
        var color = v === 2 ? 'var(--success, #16a34a)' : v === 3 ? 'var(--primary, #1a1a1a)' : 'var(--text-tertiary, #737373)';
        return <span style={{ color: color, fontWeight: 500 }}>{label}</span>;
      } },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            {row.status === 1 && (
              <Button size="sm" variant="light" color="primary" onPress={function () {
                confirm.open({
                  open: true,
                  title: t('确认账单'),
                  content: t('确定要确认账单「') + (row.period || row.id) + t('」吗？确认后账单将发送给租户。'),
                  danger: false,
                  onOk: function () { statusMutation.mutate({ record: row, status: 2 }); },
                  onCancel: confirm.close,
                  loading: statusMutation.isPending,
                });
              }}>{t("确认")}</Button>
            )}
            {row.status === 2 && (
              <Button size="sm" variant="light" onPress={function () {
                confirm.open({
                  open: true,
                  title: t('标记已发送'),
                  content: t('确定要将账单「') + (row.period || row.id) + t('」标记为已发送？'),
                  danger: false,
                  onOk: function () { statusMutation.mutate({ record: row, status: 3 }); },
                  onCancel: confirm.close,
                  loading: statusMutation.isPending,
                });
              }}>{t("标记已发送")}</Button>
            )}
          </span>
        );
      } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title={t("账单管理")} subTitle={t("账单管理 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("账单管理")}
        subTitle={t("月度账单生成、明细查询与状态管理（调用 /admin/billing/statement/list）")}
        actions={
          <Button size="sm" variant="solid" onPress={function () { setGenShow(true); }}>
            {t("生成账单")}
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
          placeholder={t("租户名称")}
          style={{ width: 200 }}
          value={keyword.tenant_name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { tenant_name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={statements}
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

      {/* 生成账单 Modal */}
      <ModalRoot isOpen={genShow} onClose={function () { setGenShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("生成月度账单")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("租户 ID")} placeholder={t("请输入租户 ID")} value={genForm.tenant_id || ''} onValueChange={function (v) { setGenField('tenant_id', v === '' ? null : parseInt(v, 10)); }} />
              <Input label={t("账期")} placeholder={t("如 2026-12")} value={genForm.period || ''} onValueChange={function (v) { setGenField('period', v); }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setGenShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={generateMutation.isPending}
              onPress={function () {
                if (!genForm.tenant_id) { toast(t('请输入租户 ID'), { variant: 'warning' }); return; }
                if (!genForm.period) { toast(t('请输入账期'), { variant: 'warning' }); return; }
                generateMutation.mutate(genForm);
              }}
            >
              {t("生成")}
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
