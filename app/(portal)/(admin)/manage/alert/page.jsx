'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/alert — 告警规则（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 v1 AlertList：阈值告警与超额策略配置（/admin/alert/rule/*）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, NumberField, TextArea } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { AdminCredGuard } from '@/components/AdminCredGuard';
import { useAdminCred } from '@/lib/useAdminCred';
import { toast } from '@heroui/react';
import {
  getAlertRuleList, createAlertRule, updateAlertRule, deleteAlertRule, testAlertRule,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageAlertPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});

  // 告警规则列表（对齐 v1 GetTable → /admin/alert/rule/list）
  var listQuery = useQuery({
    queryKey: ['adminAlerts', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getAlertRuleList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var rules = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 保存告警规则（对齐 v1 handleModalOk → /admin/alert/rule/create|update）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      if (editCurr && editCurr.id) return updateAlertRule(payload);
      return createAlertRule(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(editCurr && editCurr.id ? t('更新成功') : t('创建成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminAlerts'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  // 删除告警规则（对齐 v1 handleDelete → /admin/alert/rule/delete）
  var deleteMutation = useMutation({
    mutationFn: function (id) {
      return deleteAlertRule({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('删除成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminAlerts'] });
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

  // 测试告警规则（对齐 v1 → /admin/alert/test）
  var testMutation = useMutation({
    mutationFn: function (record) {
      return testAlertRule({ rule_id: record.id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('测试推送成功'), { variant: 'success' });
      } else {
        toast((res.data && res.data.msg) || t('测试失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('测试失败'), { variant: 'error' });
      confirm.close();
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
      resource: record.resource,
      threshold: record.threshold,
      period_minutes: record.period_minutes,
      action: record.action,
    });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('规则名称') },
    { key: 'resource', title: t('资源类型') },
    { key: 'threshold', title: t('阈值') },
    { key: 'period_minutes', title: t('周期(分钟)') },
    { key: 'action', title: t('超额策略') },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: t('测试告警规则'),
                content: t('确认对规则「') + row.name + t('」发起测试推送？'),
                danger: false,
                onOk: function () { testMutation.mutate(row); },
                onCancel: confirm.close,
                loading: testMutation.isPending && testMutation.variables === row,
              });
            }}>{t("测试")}</Button>
            <Button size="sm" variant="light" color="danger" onPress={function () {
              confirm.open({
                open: true,
                title: t('确认删除'),
                content: t('确定要删除告警规则「') + row.name + t('」吗？'),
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
        <PageHeader title={t("告警规则")} subTitle={t("告警规则 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("告警规则")}
        subTitle={t("阈值告警与超额策略配置（调用 /admin/alert/rule/list）")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增告警规则")}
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
          placeholder={t("规则名称")}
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
          dataSource={rules}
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

      {/* 新增/编辑告警规则 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr ? t('编辑告警规则') : t('新增告警规则')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("规则名称")} placeholder={t("请输入规则名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <Input label={t("资源类型")} placeholder={t("如 sms / email / storage / api_call")} value={form.resource || ''} onValueChange={function (v) { setField('resource', v); }} />
              <NumberField
                label={t("阈值")}
                placeholder={t("请输入阈值")}
                value={form.threshold !== undefined ? Number(form.threshold) : 0}
                onValueChange={function (v) { setField('threshold', v); }}
              />
              <NumberField
                label={t("周期(分钟)")}
                placeholder={t("请输入周期")}
                value={form.period_minutes !== undefined ? Number(form.period_minutes) : 0}
                onValueChange={function (v) { setField('period_minutes', v); }}
              />
              <Input label={t("超额策略")} placeholder={t("如 block / alert / throttle")} value={form.action || ''} onValueChange={function (v) { setField('action', v); }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入规则名称'), { variant: 'warning' }); return; }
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
