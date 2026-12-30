'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /manage/message/template — 消息模板管理（'use client' + HeroUI + 管理面 AdminPost）
// 对齐 apigate /admin/template/*（TemplateController + TemplateService）：
// 列表 /admin/template/list、版本 /admin/template/version/list、新增 /admin/template/create、
// 更新 /admin/template/update、激活 /admin/template/activate、预览 /admin/template/preview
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
  getTemplateList, createTemplate, updateTemplate, activateTemplate, previewTemplate,
} from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

var CHANNEL_OPTIONS = ['sms', 'email', 'push'];

export default function ManageMessageTemplatePage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var { hasCred, missing } = useAdminCred();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState(null);
  var [form, setForm] = useState({});
  var [previewShow, setPreviewShow] = useState(false);
  var [previewText, setPreviewText] = useState('');

  // 模板列表（→ /admin/template/list，ListByTenantAndState 仅返回启用版本）
  var listQuery = useQuery({
    queryKey: ['adminMsgTemplates', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return getTemplateList(para);
    },
    enabled: hasCred,
    retry: false,
  });
  var rules = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 新增/编辑模板（→ /admin/template/create|update）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      if (editCurr && editCurr.id) return updateTemplate(payload);
      return createTemplate(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(editCurr && editCurr.id ? t('更新成功') : t('创建成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr(null);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['adminMsgTemplates'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  // 激活模板为当前生效版本（→ /admin/template/activate）
  var activateMutation = useMutation({
    mutationFn: function (id) {
      return activateTemplate({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('激活成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['adminMsgTemplates'] });
      } else {
        toast((res.data && res.data.msg) || t('激活失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('激活失败'), { variant: 'error' });
      confirm.close();
    },
  });

  // 渲染预览（→ /admin/template/preview，不入库）
  var previewMutation = useMutation({
    mutationFn: function (payload) {
      return previewTemplate(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        setPreviewText((res.data.data && res.data.data.rendered) || t('（无渲染结果）'));
        setPreviewShow(true);
      } else {
        toast((res.data && res.data.msg) || t('预览失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('预览失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var onNew = function () {
    setEditCurr(null);
    setForm({ channel: '' });
    setEditShow(true);
  };

  var onEdit = function (record) {
    setEditCurr(record);
    setForm({
      name: record.name,
      channel: record.channel,
      content: record.content,
      variables: record.variables,
    });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('模板名称') },
    { key: 'channel', title: t('通道') },
    { key: 'version', title: t('版本') },
    { key: 'isActive', title: t('状态'), render: function (v) { return v ? t('生效') : t('未生效'); } },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v); } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: t('预览模板'),
                content: t('确认对模板「') + row.name + t('」发起预览渲染？'),
                danger: false,
                onOk: function () {
                  previewMutation.mutate({
                    content: row.content,
                    vars: row.variables,
                  });
                },
                onCancel: confirm.close,
                loading: previewMutation.isPending,
              });
            }}>{t("预览")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: t('激活模板'),
                content: t('确认将模板「') + row.name + t('」（v') + row.version + t('」设为当前生效版本？同通道其他版本将停用。'),
                danger: false,
                onOk: function () { activateMutation.mutate(row.id); },
                onCancel: confirm.close,
                loading: activateMutation.isPending && activateMutation.variables === row.id,
              });
            }}>{t("激活")}</Button>
          </span>
        );
      } },
  ];

  if (missing) {
    return (
      <div>
        <PageHeader title={t("消息模板")} subTitle={t("消息模板 · 管理区")} />
        <AdminCredGuard />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t("消息模板")}
        subTitle={t("统一消息模板管理（调用 /admin/template/list）")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增模板")}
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
          placeholder={t("模板名称")}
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

      {/* 新增/编辑模板 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr ? t('编辑模板') : t('新增模板')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("模板名称")} placeholder={t("请输入模板名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <Input
                label={t("通道")}
                placeholder={t("sms / email / push")}
                value={form.channel || ''}
                onValueChange={function (v) { setField('channel', v); }}
                description={t("仅支持 sms / email / push")}
              />
              <TextArea
                label={t("模板内容")}
                placeholder={t("支持 {{变量名}} 占位，如 尊敬的{{name}}，您的验证码为{{code}}")}
                rows={5}
                value={form.content || ''}
                onValueChange={function (v) { setField('content', v); }}
              />
              <Input
                label={t("变量列表")}
                placeholder={t("JSON 数组，如 [\"name\",\"code\"]，可留空")}
                value={form.variables || ''}
                onValueChange={function (v) { setField('variables', v); }}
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
                if (!form.name) { toast(t('请输入模板名称'), { variant: 'warning' }); return; }
                if (!form.channel || CHANNEL_OPTIONS.indexOf(form.channel) === -1) {
                  toast(t('通道仅支持 sms / email / push'), { variant: 'warning' });
                  return;
                }
                if (!form.content) { toast(t('请输入模板内容'), { variant: 'warning' }); return; }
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

      {/* 预览结果 Modal */}
      <ModalRoot isOpen={previewShow} onClose={function () { setPreviewShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t('模板预览')}</ModalHeader>
          <ModalBody>
            <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: 13, margin: 0, fontFamily: 'var(--font-mono, monospace)' }}>{previewText}</pre>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setPreviewShow(false); }}>{t("关闭")}</Button>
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
