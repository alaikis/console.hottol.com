'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /user/eiam/product — EIAM 授权产品管理（'use client' + HeroUI + React Query）
// 对齐 extract/Services/Authorize/IAM/eiam/EIamProduct：产品列表 + 增删改
// API：eiamProducts（eiam/productlist）+ eiamProductModify（eiam/productmodify）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Alert } from '@heroui/react';
import { Modal, ModalBody, ModalFooter } from '@/components/Modal';
import { Input } from '@/components/FormControls';
import { toast } from '@heroui/react';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import HttpPost from '@/lib/request';

export default function EIamProductPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var [editing, setEditing] = useState(null);
  var [form, setForm] = useState({});

  var listQuery = useQuery({
    queryKey: ['eiamProducts'],
    queryFn: function () {
      return HttpPost('eiam/productlist', {});
    },
  });

  var products = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];

  var saveMutation = useMutation({
    mutationFn: function (payload) {
      return HttpPost('eiam/productmodify', payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('保存成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['eiamProducts'] });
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
      code: row.code || '',
      description: row.description || '',
      status: row.status !== undefined ? row.status : 1,
    });
  };

  var columns = [
    { key: 'code', title: t('编码'), render: function (v) { return v || '-' } },
    { key: 'name', title: t('产品名称'), render: function (v) { return v || '-' } },
    { key: 'description', title: t('描述'), render: function (v) { return v || '-' } },
    { key: 'status', title: t('状态'), render: function (v) {
        var active = v === 1 || v === 'enabled' || v === 'active';
        return <span style={{ color: active ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{active ? t('启用') : t('禁用')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function (v, record) {
        return (
          <div style={{ display: 'flex', gap: 8 }}>
            <Button size="sm" variant="light" onPress={function () { openEdit(record); }}>
              {t("编辑")}
            </Button>
          </div>
        );
      } },
  ];

  return (
    <div>
      <PageHeader title={t("EIAM 授权产品")} subTitle={t("企业 IAM 授权产品管理")} />

      {listQuery.isLoading ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-tertiary, #737373)' }}>{t("加载中…")}</div>
      ) : (
        <DataGrid
          dataSource={products}
          columns={columns}
          loading={listQuery.isFetching}
          pagination={false}
          title={t("授权产品列表")}
        />
      )}

      {/* 编辑弹窗（HeroUI Modal 受控） */}
      <Modal isOpen={!!editing} onOpenChange={function (o) { if (!o) setEditing(null); }}>
        <ModalBody>
          <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>{t("编辑产品")}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Input label={t("编码")} value={form.code} onValueChange={function (v) { setForm(function (f) { return { ...f, code: v }; }); }} />
            <Input label={t("产品名称")} value={form.name} onValueChange={function (v) { setForm(function (f) { return { ...f, name: v }; }); }} />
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
