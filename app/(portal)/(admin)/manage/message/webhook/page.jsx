'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/message/webhook — Webhook 回调订阅管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 apigate /admin/webhook/*（WebhookController + WebhookService）：
// 列表 /list（secret 脱敏）、订阅 /subscribe、更新 /update、删除 /delete、启停 /status、测试 /test
// secret 后端 AES-GCM 加密，列表脱敏（json:"-" 不输出），编辑时留空则不变更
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
  getWebhookList, subscribeWebhook, updateWebhook, deleteWebhook, testWebhook, setWebhookStatus,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function ManageMessageWebhookPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});

  // Webhook 列表（→ /admin/webhook/list，secret 脱敏）
  var listQuery = useQuery({
    queryKey: ['adminMsgWebhooks', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getWebhookList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var rows = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 新增/编辑订阅（→ /admin/webhook/subscribe|update）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      if (editCurr && editCurr.id) return updateWebhook(payload);
      return subscribeWebhook(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(editCurr && editCurr.id ? t('更新成功') : t('订阅成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminMsgWebhooks'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  // 删除订阅（→ /admin/webhook/delete）
  var deleteMutation = useMutation({
    mutationFn: function (id) {
      return deleteWebhook({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('删除成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminMsgWebhooks'] });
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

  // 启停订阅（→ /admin/webhook/status，state 为 bool）
  var statusMutation = useMutation({
    mutationFn: function (payload) {
      return setWebhookStatus(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('状态更新成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminMsgWebhooks'] });
      } else {
        toast((res.data && res.data.msg) || t('状态更新失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('状态更新失败'), { variant: 'error' });
      confirm.close();
    },
  });

  // 测试推送（→ /admin/webhook/test，异步发送测试 payload）
  var testMutation = useMutation({
    mutationFn: function (id) {
      return testWebhook({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast((res.data.data && res.data.data.message) || t('测试推送已异步发送'), { variant: 'success' });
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
    setForm({ events: 'message.sent' });
    setEditShow(true);
  };

  var onEdit = function (record) {
    setEditCurr(record);
    setForm({
      url: record.url,
      events: record.events,
      // secret 脱敏，编辑时留空表示不变更；如需修改请填新值（将重新加密）
      secret: '',
    });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'url', title: t('回调地址'), render: function (v) { return <span style={{ wordBreak: 'break-all' }}>{v}</span>; } },
    { key: 'events', title: t('事件') },
    { key: 'state', title: t('状态'), render: function (v) { return v ? t('启用') : t('停用'); } },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v); } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: t('测试推送'),
                content: t('确认向该 Webhook 异步发送一条测试 payload？'),
                danger: false,
                onOk: function () { testMutation.mutate(row.id); },
                onCancel: confirm.close,
                loading: testMutation.isPending && testMutation.variables === row.id,
              });
            }}>{t("测试")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: row.state ? t('停用订阅') : t('启用订阅'),
                content: t('确认') + (row.state ? t('停用') : t('启用')) + t('该 Webhook 订阅？'),
                danger: false,
                onOk: function () { statusMutation.mutate({ id: row.id, state: !row.state }); },
                onCancel: confirm.close,
                loading: statusMutation.isPending,
              });
            }}>{row.state ? t("停用") : t("启用")}</Button>
            <Button size="sm" variant="light" color="danger" onPress={function () {
              confirm.open({
                open: true,
                title: t('确认删除'),
                content: t('确定要删除该 Webhook 订阅？'),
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
        <PageHeader title={t("Webhook")} subTitle={t("Webhook · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("Webhook 订阅")}
        subTitle={t("回调订阅管理（调用 /admin/webhook/list，secret 字段加密存储脱敏）")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增订阅")}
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
          placeholder={t("回调地址")}
          style={{ width: 240 }}
          value={keyword.url__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { url__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={rows}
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

      {/* 新增/编辑订阅 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr ? t('编辑订阅') : t('新增订阅')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label={t("回调地址")}
                placeholder={t("https://your.domain.com/webhook/message")}
                value={form.url || ''}
                onValueChange={function (v) { setField('url', v); }}
                description={t("仅支持 http/https，后端做 DNS 反连防护拒绝内网地址")}
              />
              <Input
                label={t("事件类型")}
                placeholder={t("逗号分隔，如 message.sent 或 * 全部")}
                value={form.events || ''}
                onValueChange={function (v) { setField('events', v); }}
              />
              <TextArea
                label={t("签名密钥")}
                placeholder={editCurr ? t("留空则不变更原密钥；填写将重新加密覆盖") : t("用于 HMAC-SHA256 签名，留空则不签名")}
                rows={2}
                value={form.secret || ''}
                onValueChange={function (v) { setField('secret', v); }}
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
                if (!form.url) { toast(t('请输入回调地址'), { variant: 'warning' }); return; }
                if (!/^(https?:\/\/)/i.test(form.url)) {
                  toast(t('回调地址仅支持 http/https'), { variant: 'warning' });
                  return;
                }
                if (!form.events) { toast(t('请输入事件类型'), { variant: 'warning' }); return; }
                var payload = Object.assign({}, form);
                if (editCurr && editCurr.id) payload.id = editCurr.id;
                if (!payload.secret) delete payload.secret;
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
