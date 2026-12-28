'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/storage/endpoint — 存储节点管理（'use client' + React Query + HeroUI）
// 对齐 v1 Endpoints：节点列表 + 搜索 + 分页 + 新增/编辑节点
// API：/service/storageendpointpage / /service/storageendpointadmin / merchant/specuse/auths / system/storage/endpoints
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function StorageEndpointPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 授权通道（对齐 v1 getGraphs → merchant/specuse/auths service=StorageChannels）
  var channelsQuery = useQuery({
    queryKey: ['specuse', 'StorageChannels'],
    queryFn: function () {
      return apis.specUseAuths({ code: 'DevConfig', service: 'StorageChannels', pageNumber: 1, pageSize: 10000 });
    },
  });
  var channels = (channelsQuery.data && channelsQuery.data.data && channelsQuery.data.data.data) || [];

  // 系统存储节点（对齐 v1 getSystemEndpoints → system/storage/endpoints）
  var systemQuery = useQuery({
    queryKey: ['storageSystemEndpoints'],
    queryFn: function () {
      return apis.storageSystemEndpoints();
    },
  });
  var systemEndpoints = (systemQuery.data && systemQuery.data.data) || [];

  // 节点列表
  var listQuery = useQuery({
    queryKey: ['storageEndpoints', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.storageEndpointPage(para);
    },
  });
  var endpoints = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交节点（对齐 v1 handle → /service/storageendpointadmin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.storageEndpointAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.ok) {
        toast(t('存储节点信息提交成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['storageEndpoints'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('提交失败'), { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('提交失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({});
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.credential_provider = data.credential_provider ? data.credential_provider.id : undefined;
    data.end_point = data.end_point ? data.end_point.id : undefined;
    setEditCurr(data);
    setForm({
      name: data.name,
      credential_provider: data.credential_provider,
      end_point: data.end_point,
    });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  // 当前选中的 grant code（用于过滤系统节点）
  var chosenChannel = form.credential_provider ? (channels.find(function (c) { return c.id === form.credential_provider; }) || {}) : null;
  var providerCode = chosenChannel && chosenChannel.grant ? chosenChannel.grant.code : null;
  var visibleSystem = systemEndpoints.filter(function (e) { return e.privider_code === providerCode; });

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('备注名称') },
    { key: 'platform', title: t('平台'), render: function (v, row) { return row.credential_provider && row.credential_provider.grant ? row.credential_provider.grant.name : '-' } },
    { key: 'provider', title: t('授权帐户'), render: function (v, row) { return row.credential_provider ? row.credential_provider.name : '-' } },
    { key: 'endpoint', title: t('节点'), render: function (v, row) { return row.end_point ? row.end_point.name + ' - ' + row.end_point.code : '-' } },
    { key: 'state', title: t('状态'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>
            {t("编辑")}
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("存储节点管理")}
        subTitle={t("对存储节点进行集中管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增存储节点")}
          </Button>
        }
      />

      {/* 搜索栏 */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder={t("帐户名称")}
          style={{ width: 200 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <SelectRoot
          placeholder={t("通道域名")}
          style={{ width: 200 }}
          selectedKey={keyword.domain ? String(keyword.domain) : null}
          onSelectionChange={function (s) { setKeyword(function (k) { var n = Object.assign({}, k); if (s === 'all' || !s) delete n.domain; else n.domain = s; return n; }); }}
        >
          <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
          <SelectPopover><ListBox aria-label={t("选项")}>
            {channels.map(function (c) {
              return <ListBox.Item key={c.id} id={String(c.id)}>{c.name}<ListBox.ItemIndicator /></ListBox.Item>;
            })}
          </ListBox></SelectPopover>
        </SelectRoot>
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={endpoints}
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

      {/* 新增/编辑节点 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("存储节点管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("节点名称")} placeholder={t("请输入节点名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot
                label={t("平台通道")}
                placeholder={t("请选择平台通道")}
                selectedKey={form.credential_provider ? String(form.credential_provider) : null}
                isDisabled={!!editCurr.id}
                onSelectionChange={function (s) { setField('credential_provider', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {channels.map(function (c) {
                    return <ListBox.Item key={c.id} id={String(c.id)}>{c.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              {providerCode && (
                <SelectRoot
                  label={t("存储节点")}
                  placeholder={t("请选择合适的节点")}
                  selectedKey={form.end_point ? String(form.end_point) : null}
                  isDisabled={!!editCurr.id}
                  onSelectionChange={function (s) { setField('end_point', s === 'all' ? undefined : s); }}
                >
                  <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                  <SelectPopover><ListBox aria-label={t("选项")}>
                    {visibleSystem.map(function (e) {
                      return <ListBox.Item key={e.id} id={String(e.id)}>{e.name + ' - ' + e.code}<ListBox.ItemIndicator /></ListBox.Item>;
                    })}
                  </ListBox></SelectPopover>
                </SelectRoot>
              )}
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入节点名称'), { variant: 'warning' }); return; }
                if (!form.credential_provider) { toast(t('请选择平台通道'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("提交存储节点信息")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
