'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/storage/buckets — 存储桶管理（'use client' + React Query + HeroUI）
// 对齐 v1 Buckets：存储桶列表 + 搜索 + 分页 + 新增存储桶
// API：/service/storagebucketlist / /service/storagebucketcreate / /service/storageendpointpage
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

const AUTHORITIES = [
  { value: 'private', label: '私有读写' },
  { value: 'public-read', label: '公有读私有写' },
  { value: 'public-read-write', label: '公有读写' },
];

export default function StorageBucketsPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [form, setForm] = useState({});

  // 节点下拉（对齐 v1 loadEndpoints → /service/storageendpointpage）
  var endpointsQuery = useQuery({
    queryKey: ['storageEndpointsAll'],
    queryFn: function () {
      return apis.storageEndpointPage({ pageNumber: 1, pageSize: 2000 });
    },
  });
  var endpoints = (endpointsQuery.data && endpointsQuery.data.data && endpointsQuery.data.data.data) || [];

  // 存储桶列表
  var listQuery = useQuery({
    queryKey: ['storageBuckets', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.storageBucketList(para);
    },
  });
  var buckets = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交存储桶（对齐 v1 handle → /service/storagebucketcreate）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      return apis.storageBucketCreate(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(t('存储桶信息提交成功'), { variant: 'success' });
        setEditShow(false);
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['storageBuckets'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('提交失败'), { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('提交失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setForm({});
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('存储桶名称') },
    { key: 'provider', title: t('节点'), render: function (v, row) { return row.provider ? row.provider.name : '-' } },
    { key: 'state', title: t('状态'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function () {
        return (
          <Button size="sm" variant="light">{t("属性")}</Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("存储桶管理")}
        subTitle={t("对存储桶进行配置与文件管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增存储桶")}
          </Button>
        }
      />

      {/* 搜索栏 */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder={t("存储桶名称")}
          style={{ width: 220 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={buckets}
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

      {/* 新增存储桶 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("存储桶管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label={t("节点名称")}
                placeholder={t("请输入节点名称...")}
                description={t("必须使用英文，若亚马逊需绑定域名，则使用相应绑定域名")}
                value={form.name || ''}
                onValueChange={function (v) { setField('name', v); }}
              />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("访问权限")}</span>
                <RadioGroup
                  value={form.authority || undefined}
                  onValueChange={function (v) { setField('authority', v); }}
                >
                  {AUTHORITIES.map(function (a) {
                    return <Radio key={a.value} value={a.value}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t(a.label)}</Radio.Content></Radio>;
                  })}
                </RadioGroup>
              </div>
              <SelectRoot
                label={t("节点")}
                placeholder={t("请选择相应的节点")}
                selectedKey={form.provider ? String(form.provider) : null}
                onSelectionChange={function (s) { setField('provider', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {endpoints.map(function (e) {
                    return <ListBox.Item key={e.id} id={String(e.id)}>{e.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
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
                if (!form.authority) { toast(t('请选择合适的权限'), { variant: 'warning' }); return; }
                if (!form.provider) { toast(t('请选择相应的节点'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("提交存储桶信息")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
