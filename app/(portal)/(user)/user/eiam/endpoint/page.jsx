'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /user/eiam/endpoint — EIAM 授权节点管理（'use client' + HeroUI + React Query）
// 对齐 extract/Services/Authorize/IAM/eiam/EIamEndpoint：端点列表 + 增删改
// API：eiamEndpoints（eiam/endpointlist）+ eiamEndpointAdmin（eiam/endpointadmin）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button } from '@heroui/react';
import { Modal, ModalBody, ModalFooter } from '@/components/Modal';
import { Input } from '@/components/FormControls';
import { toast } from '@heroui/react';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import HttpPost from '@/lib/request';

export default function EIamEndpointPage() { useI18nTick();
  var queryClient = useQueryClient();

  var [editing, setEditing] = useState(null);
  var [form, setForm] = useState({});

  var listQuery = useQuery({
    queryKey: ['eiamEndpoints'],
    queryFn: function () {
      return HttpPost('eiam/endpointlist', {});
    },
  });

  var endpoints = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];

  var saveMutation = useMutation({
    mutationFn: function (payload) {
      return HttpPost('eiam/endpointadmin', payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('保存成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['eiamEndpoints'] });
      } else {
        toast((res.data && res.data.msg) || t('保存失败'), { variant: 'error' });
      }
      setEditing(null);
    },
    onError: function (err) {
      toast((err && err.message) || t('保存失败'), { variant: 'error' });
    },
  });

  var openEdit = function (row) {
    setEditing(row);
    setForm({
      name: row.name || '',
      url: row.url || '',
      type: row.type || '',
      description: row.description || '',
      status: row.status !== undefined ? row.status : 1,
    });
  };

  var columns = [
    { key: 'name', title: t('端点名称'), render: function (v) { return v || '-' } },
    { key: 'url', title: t('地址'), render: function (v) {
        return v ? <span style={{ fontFamily: 'monospace', fontSize: 13 }}>{v}</span> : '-';
      } },
    { key: 'type', title: t('类型'), render: function (v) { return v || '-' } },
    { key: 'status', title: t('状态'), render: function (v) {
        var active = v === 1 || v === 'enabled' || v === 'active';
        return <span style={{ color: active ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{active ? t('启用') : t('禁用')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function (v, record) {
        return (
          <Button size="sm" variant="light" onPress={function () { openEdit(record); }}>
            {t("编辑")}
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader title={t("EIAM 授权节点")} subTitle={t("企业 IAM 授权端点管理")} />

      {listQuery.isLoading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-tertiary, #737373)' }}>{t("加载中…")}</div>
      ) : (
        <DataGrid
          dataSource={endpoints}
          columns={columns}
          loading={listQuery.isFetching}
          pagination={false}
          title={t("授权端点列表")}
        />
      )}

      <Modal isOpen={!!editing} onOpenChange={function (o) { if (!o) setEditing(null); }}>
        <ModalBody>
          <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>{t("编辑端点")}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Input label={t("端点名称")} value={form.name} onValueChange={function (v) { setForm(function (f) { return { ...f, name: v }; }); }} />
            <Input label={t("地址")} value={form.url} onValueChange={function (v) { setForm(function (f) { return { ...f, url: v }; }); }} />
            <Input label={t("类型")} value={form.type} onValueChange={function (v) { setForm(function (f) { return { ...f, type: v }; }); }} />
            <Input label={t("描述")} value={form.description} onValueChange={function (v) { setForm(function (f) { return { ...f, description: v }; }); }} />
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="flat" size="sm" onPress={function () { setEditing(null); }}>
            {t("取消")}
          </Button>
          <Button color="primary" size="sm" isPending={saveMutation.isPending} onPress={function () { saveMutation.mutate({ ...form, id: editing.id }); }}>
            {t("保存")}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
