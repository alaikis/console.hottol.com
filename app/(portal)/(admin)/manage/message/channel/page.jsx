'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/message/channel — 通道管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 apigate /admin/channel/*（ChannelController + ChannelService）：
// 列表 /list、新增 /create、更新 /update、删除 /delete、启停 /status、连通性测试 /test
// config 字段后端 AES-256-GCM 加密，列表脱敏不返回，编辑时留空则不变更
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
  getChannelList, createChannel, updateChannel, deleteChannel, testChannel, setChannelStatus,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

var CHANNEL_OPTIONS = ['sms', 'email', 'push'];

export default function ManageMessageChannelPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});
  var [testShow, setTestShow] = useState(false);
  var [testResult, setTestResult] = useState('');

  // 通道列表（→ /admin/channel/list，config 脱敏）
  var listQuery = useQuery({
    queryKey: ['adminMsgChannels', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getChannelList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var rows = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 新增/编辑通道（→ /admin/channel/create|update）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      if (editCurr && editCurr.id) return updateChannel(payload);
      return createChannel(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(editCurr && editCurr.id ? t('更新成功') : t('创建成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminMsgChannels'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  // 删除通道（→ /admin/channel/delete）
  var deleteMutation = useMutation({
    mutationFn: function (id) {
      return deleteChannel({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('删除成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminMsgChannels'] });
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

  // 启停通道（→ /admin/channel/status，state 为 bool）
  var statusMutation = useMutation({
    mutationFn: function (payload) {
      return setChannelStatus(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('状态更新成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminMsgChannels'] });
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

  // 连通性测试（→ /admin/channel/test，dry run 解密验证 + 缓存校验）
  var testMutation = useMutation({
    mutationFn: function (id) {
      return testChannel({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        var d = (res.data.data && res.data.data) || {};
        setTestResult([
          t('提供商') + ': ' + (d.provider || '-'),
          t('通道') + ': ' + (d.channel || '-'),
          t('配置解密') + ': ' + (d.decrypted ? t('成功') : t('失败')),
          d.cacheHit ? t('Redis 缓存命中') : (d.cacheError ? t('缓存异常: ') + d.cacheError : t('Redis 未命中')),
        ].join('\n'));
        setTestShow(true);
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
    setForm({ channel: '', isPrimary: false });
    setEditShow(true);
  };

  var onEdit = function (record) {
    setEditCurr(record);
    setForm({
      name: record.name,
      provider: record.provider,
      channel: record.channel,
      isPrimary: !!record.isPrimary,
      // config 脱敏，编辑时留空表示不变更；如需修改请填新值（将重新加密）
      config: '',
    });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('通道名称') },
    { key: 'provider', title: t('提供商') },
    { key: 'channel', title: t('通道类型') },
    { key: 'isPrimary', title: t('主通道'), render: function (v) { return v ? t('是') : t('否'); } },
    { key: 'state', title: t('状态'), render: function (v) { return v ? t('启用') : t('停用'); } },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v); } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: t('通道测试'),
                content: t('确认对通道「') + row.name + t('」发起连通性测试（dry run）？'),
                danger: false,
                onOk: function () { testMutation.mutate(row.id); },
                onCancel: confirm.close,
                loading: testMutation.isPending && testMutation.variables === row.id,
              });
            }}>{t("测试")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: row.state ? t('停用通道') : t('启用通道'),
                content: t('确认') + (row.state ? t('停用') : t('启用')) + t('通道「') + row.name + t('」？'),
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
                content: t('确定要删除通道「') + row.name + t('」吗？'),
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
        <PageHeader title={t("通道管理")} subTitle={t("通道管理 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("通道管理")}
        subTitle={t("统一消息通道配置（调用 /admin/channel/list，config 字段加密存储）")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增通道")}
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
          placeholder={t("通道名称")}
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

      {/* 新增/编辑通道 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr ? t('编辑通道') : t('新增通道')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("通道名称")} placeholder={t("如 阿里云短信通道")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <Input label={t("提供商")} placeholder={t("smsbao / aliyun / qcloud / smtp 等")} value={form.provider || ''} onValueChange={function (v) { setField('provider', v); }} />
              <Input
                label={t("通道类型")}
                placeholder={t("sms / email / push")}
                value={form.channel || ''}
                onValueChange={function (v) { setField('channel', v); }}
                description={t("仅支持 sms / email / push")}
              />
              <TextArea
                label={t("配置（加密存储）")}
                placeholder={editCurr ? t("留空则不变更原配置；填写将重新加密覆盖") : t("JSON 格式，如 {\"accessKey\":\"...\",\"secret\":\"...\"}")}
                rows={4}
                value={form.config || ''}
                onValueChange={function (v) { setField('config', v); }}
              />
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={!!form.isPrimary}
                  onChange={function (e) { setField('isPrimary', e.target.checked); }}
                  style={{ width: 14, height: 14, accentColor: 'var(--accent)' }}
                />
                {t('设为主通道（同类型将自动取消其他主通道）')}
              </label>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入通道名称'), { variant: 'warning' }); return; }
                if (!form.provider) { toast(t('请输入提供商'), { variant: 'warning' }); return; }
                if (!form.channel || CHANNEL_OPTIONS.indexOf(form.channel) === -1) {
                  toast(t('通道类型仅支持 sms / email / push'), { variant: 'warning' });
                  return;
                }
                // 新增时 config 必填；编辑时留空表示不变更
                if (!editCurr && !form.config) { toast(t('请输入配置（JSON）'), { variant: 'warning' }); return; }
                var payload = Object.assign({}, form);
                if (editCurr && editCurr.id) payload.id = editCurr.id;
                if (!payload.config) delete payload.config;
                saveMutation.mutate(payload);
              }}
            >
              {t("确定")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 测试结果显示 Modal */}
      <ModalRoot isOpen={testShow} onClose={function () { setTestShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t('通道测试结果')}</ModalHeader>
          <ModalBody>
            <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: 13, margin: 0, fontFamily: 'var(--font-mono, monospace)' }}>{testResult}</pre>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setTestShow(false); }}>{t("关闭")}</Button>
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
