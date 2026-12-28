'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /applications/authorizes — 开发者集中管理（'use client' + React Query + HeroUI）
// 对齐 v1 Authorizes：开发者列表 + 搜索 + 分页 + 生成新开发者帐户
// API：grant/developer/list / gant/authorize/generator
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '/' + pad(dd.getMonth() + 1) + '/' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function DeveloperAuthorizesPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [form, setForm] = useState({ clientId: '' });

  // 开发者列表（对齐 v1 getTablePage → grant/developer/list）
  var listQuery = useQuery({
    queryKey: ['developers', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.developerList(para);
    },
  });
  var developers = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 生成开发者（对齐 v1 → gant/authorize/generator，结果弹窗展示 appId/secret）
  var generatorMutation = useMutation({
    mutationFn: function (payload) {
      return apis.developerGenerator(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.ok) {
        var dev = res.data.data.dev;
        confirm.open({
          open: true,
          title: t('开发者生成成功'),
          content: t('开发者ID：') + (dev.appId || '') + t('\n开发者密钥：') + (dev.secret || ''),
          danger: false,
          onOk: confirm.close,
          onCancel: confirm.close,
          loading: false,
        });
        setEditShow(false);
        setForm({ clientId: '' });
        queryClient.invalidateQueries({ queryKey: ['developers'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('生成失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  var columns = [
    { key: 'appId', title: 'key' },
    { key: 'secret', title: 'secret' },
    { key: 'client', title: t('终端名称'), render: function (v, row) {
        return row.client ? row.client.name : t('通用开发者');
      } },
    { key: 'app', title: t('应用名称'), render: function (v, row) {
        return row.client && row.client.app ? row.client.app.name : t('通用开发者');
      } },
    { key: 'state', title: t('状态'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--danger, #ef4444)' }}>{v ? t('可用') : t('禁用')}</span>;
      } },
    { key: 'create_at', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        if (!row.state) return <span style={{ color: 'var(--text-tertiary, #737373)' }}>-</span>;
        return <span style={{ color: 'var(--danger, #ef4444)', fontSize: 13 }}>{t("禁用")}</span>;
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("开发者集中管理")}
        subTitle={t("终端开发者帐户集中生成与状态管理")}
        actions={
          <Button size="sm" variant="solid" onPress={function () { setEditShow(true); }}>
            {t("生成新的开发者帐户")}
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
          placeholder="key"
          style={{ width: 140 }}
          value={keyword.AppId || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { AppId: v }); }); }}
        />
        <Input
          placeholder={t("终端名称")}
          style={{ width: 160 }}
          value={keyword.Client__Name__icontains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { Client__Name__icontains: v }); }); }}
        />
        <Input
          placeholder={t("应用名称")}
          style={{ width: 160 }}
          value={keyword.Client__APP__Name__icontains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { Client__APP__Name__icontains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("开发者搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={developers}
          columns={columns}
          loading={listQuery.isFetching}
          pagination={false}
          pageSize={pageSize}
          rowKey="appId"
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

      {/* 生成开发者 Modal（对齐 v1：终端 ID 输入） */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("生成新的授权")}</ModalHeader>
          <ModalBody>
            <Input
              label={t("终端 ID")}
              placeholder={t("终端 ID（留空则生成通用开发者）")}
              value={form.clientId}
              onValueChange={function (v) { setForm(function (f) { return Object.assign({}, f, { clientId: v }); }); }}
            />
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={generatorMutation.isPending}
              onPress={function () {
                generatorMutation.mutate({ clientId: form.clientId || undefined });
              }}
            >
              {t("生成新的授权")}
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
