'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/sms/application — 短信应用管理（'use client' + React Query + HeroUI）
// 对齐 v1 SmsApp：应用列表 + 搜索 + 分页 + 新增/编辑应用（含动态 property 字段）
// API：merchant/smsapplist / merchant/smsappadmin / merchant/specuse/auths / system/form/fields
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer } from '@/components/Modal';
import { Input, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function SmsApplicationPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [property, setProperty] = useState({});

  // 授权通道（对齐 v1 getGraphs → merchant/specuse/auths service=SmsChannels）
  var channelsQuery = useQuery({
    queryKey: ['specuse', 'SmsChannels'],
    queryFn: function () {
      return apis.specUseAuths({ code: 'DevConfig', service: 'SmsChannels', pageNumber: 1, pageSize: 10000 });
    },
  });
  var channels = (channelsQuery.data && channelsQuery.data.data && channelsQuery.data.data.data) || [];

  // 动态表单字段（对齐 v1 getFields → system/form/fields name=SmsChannel）
  var fieldsQuery = useQuery({
    queryKey: ['formfields', 'SmsChannel'],
    queryFn: function () {
      return apis.formFields({ name: 'SmsChannel' });
    },
  });
  var fields = (fieldsQuery.data && fieldsQuery.data.data) || [];

  // 应用列表
  var listQuery = useQuery({
    queryKey: ['smsapps', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.smsAppList(para);
    },
  });
  var appList = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交应用（对齐 v1 Handle → merchant/smsappadmin，property 字段序列化）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      var prop = Object.assign({}, property);
      para.property = JSON.stringify(prop);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.smsAppAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(t('短信应用信息提交成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        setProperty({});
        queryClient.invalidateQueries({ queryKey: ['smsapps'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('提交失败'), { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('提交失败'), { variant: 'error' });
    },
  });

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    var chosen = data.graph ? data.graph.grant ? data.graph.grant.id : null : null;
    if (data.property) {
      var tp = JSON.parse(data.property);
      setProperty(tp);
    } else {
      setProperty({});
    }
    data.graph = data.graph ? data.graph.id : undefined;
    setEditCurr(data);
    setForm({
      name: data.name,
      graph: data.graph,
    });
    setEditShow(true);
  };

  var onNew = function () {
    setEditCurr({});
    setForm({});
    setProperty({});
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var setProp = function (key, value) {
    setProperty(function (p) { return Object.assign({}, p, { [key]: value }); });
  };

  // 当前选中的授权通道 ID（用于过滤动态字段）
  var chosenGrant = form.graph ? (channels.find(function (c) { return c.id === form.graph; }) || {}).grant : null;
  var chosenChannelId = chosenGrant ? chosenGrant.id : null;
  var visibleFields = fields.filter(function (f) { return parseInt(f.figure) === chosenChannelId; });

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('应用名称') },
    { key: 'channel', title: t('授权通道'), render: function (v, row) { return row.graph ? row.graph.name : '-' } },
    { key: 'platform', title: t('授权平台'), render: function (v, row) { return row.graph && row.graph.grant ? row.graph.grant.name : '-' } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>
            {t("应用编辑")}
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("短信应用")}
        subTitle={t("对平台短信应用的集中管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增短信应用")}
          </Button>
        }
      />

      {/* 搜索栏 */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder={t("请输入应用名称")}
          style={{ width: 200 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <SelectRoot
          placeholder={t("应用通道")}
          style={{ width: 200 }}
          selectedKey={keyword.Graph__Id ? String(keyword.Graph__Id) : null}
          onSelectionChange={function (s) { setKeyword(function (k) { var n = Object.assign({}, k); if (s === 'all' || !s) delete n.Graph__Id; else n.Graph__Id = s; return n; }); }}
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
          dataSource={appList}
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

      {/* 新增/编辑应用 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("短信应用管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("应用名称")} placeholder={t("请输入应用名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot
                label={t("应用通道")}
                placeholder={t("请选择合理的应用通道")}
                selectedKey={form.graph ? String(form.graph) : null}
                onSelectionChange={function (s) {
                  var gid = s === 'all' ? null : s;
                  setField('graph', gid);
                  setProperty({});
                }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {channels.map(function (c) {
                    return <ListBox.Item key={c.id} id={String(c.id)}>{c.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              {visibleFields.length > 0 && (
                <div style={{ borderLeft: '3px solid var(--border, #e8e8e8)', paddingLeft: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 8 }}>{t("通道配置参数")}</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {visibleFields.map(function (f) {
                      return (
                        <Input
                          key={f.id}
                          label={f.label}
                          placeholder={t('请输入') + f.label}
                          description={f.help || ''}
                          value={property[f.prop] || ''}
                          onValueChange={function (v) { setProp(f.prop, v); }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </ModalBody>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 16px', borderTop: '1px solid var(--border, #e8e8e8)' }}>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入应用名称'), { variant: 'warning' }); return; }
                if (!form.graph) { toast(t('请选择合理的应用通道'), { variant: 'warning' }); return; }
                var payload = Object.assign({}, form);
                payload.graph = form.graph;
                saveMutation.mutate(payload);
              }}
            >
              {t("提交短信应用信息")}
            </Button>
          </div>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
