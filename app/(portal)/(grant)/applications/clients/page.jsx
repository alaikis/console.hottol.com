'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /applications/clients — 客户端集中管理（'use client' + React Query + HeroUI）
// 对齐 v1 ClientList：客户端列表 + 搜索 + 分页 + 新增/编辑客户端 + 生成开发者
// API：grant/clientlist / grant/application/client/modify / grant/application/list / grant/group/list / gant/authorize/generator
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  return dd.toLocaleDateString() + ' ' + dd.toLocaleTimeString();
}

export default function ClientListPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 应用下拉（对齐 v1 GetApps → grant/application/list）
  var appsQuery = useQuery({
    queryKey: ['appsAll'],
    queryFn: function () {
      return apis.applicationList({ pageNumber: 1, pageSize: 99999 });
    },
  });
  var apps = (appsQuery.data && appsQuery.data.data && appsQuery.data.data.data) || [];

  // 授权分组下拉（对齐 v1 GetGrantGroups → grant/group/list）
  var groupsQuery = useQuery({
    queryKey: ['grantGroupsAll'],
    queryFn: function () {
      return apis.grantGroupList({ pageNumber: 1, pageSize: 20000 });
    },
  });
  var groups = (groupsQuery.data && groupsQuery.data.data && groupsQuery.data.data.data) || [];

  // 客户端列表（对齐 v1 getTablePage → grant/clientlist）
  var listQuery = useQuery({
    queryKey: ['clients', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.clientList(para);
    },
  });
  var clients = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交客户端（对齐 v1 handle → grant/application/client/modify）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.clientModify(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(t('应用信息处理完成'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['clients'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('处理失败'), { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('处理失败'), { variant: 'error' });
    },
  });

  // 生成开发者（对齐 v1 → gant/authorize/generator，结果弹窗展示 appId/secret）
  var generatorMutation = useMutation({
    mutationFn: function (clientId) {
      var payload = {};
      if (clientId) payload.clientId = clientId;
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
        queryClient.invalidateQueries({ queryKey: ['clients'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('生成失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({});
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    if (data.open_id_group && data.open_id_group.id !== undefined) data.open_id_group = data.open_id_group.id;
    if (data.app && data.app.id !== undefined) data.app = data.app.id;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'JWT KEY' },
    { key: 'name', title: t('客户端名称') },
    { key: 'homeUrl', title: t('应用地址') },
    { key: 'ssoUrl', title: t('登陆返回地址') },
    { key: 'open_client', title: t('应用类型'), render: function (v) {
        return <span style={{ color: v ? 'var(--primary, #1a1a1a)' : 'var(--text-secondary, #525252)' }}>{v ? t('开放客户端') : t('系统客户端')}</span>;
      } },
    { key: 'need_deploy', title: t('部署状态'), render: function (v) {
        return <span style={{ color: v ? 'var(--danger, #ef4444)' : 'var(--success, #16a34a)' }}>{v ? t('待部署') : t('已部署')}</span>;
      } },
    { key: 'expire', title: t('过期时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button
              size="sm"
              variant="light"
              color="primary"
              isPending={generatorMutation.isPending && generatorMutation.variables === row.id}
              onPress={function () { generatorMutation.mutate(row.id); }}
            >
              {t("生成开发者")}
            </Button>
            <Button size="sm" variant="light" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("客户端集中管理")}
        subTitle={t("客户端集中化管理平台，可对客户端信息以及客户端的用户群进行集中化管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增客户端")}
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
          placeholder={t("客户端名称")}
          style={{ width: 180 }}
          value={keyword.name__icontains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__icontains: v }); }); }}
        />
        <Input
          placeholder={t("应用名称")}
          style={{ width: 180 }}
          value={keyword.App__Name__icontains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { App__Name__icontains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("客户端搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={clients}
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

      {/* 新增/编辑客户端 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("客户端管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("客户端名称")} placeholder={t("请输入客户端名称...")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <Input label={t("客户端 LOGO")} placeholder={t("请输入 LOGO 图片 URL")} value={form.icon || ''} onValueChange={function (v) { setField('icon', v); }} />
              {form.icon && (
                <img src={form.icon} alt="logo" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--border, #e8e8e8)' }} />
              )}
              <SelectRoot
                label={t("开放登陆授权组")}
                placeholder={t("请选择开放登陆授权组...")}
                selectedKey={form.open_id_group ? String(form.open_id_group) : null}
                onSelectionChange={function (s) { setField('open_id_group', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {groups.map(function (g) {
                    return <ListBox.Item key={g.id} id={String(g.id)}>{g.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <SelectRoot
                label={t("所属应用")}
                placeholder={t("请选择所属应用...")}
                selectedKey={form.app ? String(form.app) : null}
                onSelectionChange={function (s) { setField('app', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {apps.map(function (a) {
                    return <ListBox.Item key={a.id} id={String(a.id)}>{a.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <Input label={t("登陆校检页")} placeholder={t("请输入登陆校检页...")} value={form.ssoUrl || ''} onValueChange={function (v) { setField('ssoUrl', v); }} />
              <Input label={t("应用着陆页")} placeholder={t("请输入应用着陆页...")} value={form.homeUrl || ''} onValueChange={function (v) { setField('homeUrl', v); }} />
              <Input label={t("客户端域名")} placeholder={t("客户端域名...")} value={form.host || ''} onValueChange={function (v) { setField('host', v); }} />
              <TextArea label={t("客户端介绍")} placeholder={t("客户端介绍...")} value={form.intro || ''} onValueChange={function (v) { setField('intro', v); }} rows={4} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入客户端名称'), { variant: 'warning' }); return; }
                if (!form.app) { toast(t('请选择所属应用'), { variant: 'warning' }); return; }
                if (!form.ssoUrl) { toast(t('请输入登陆校检页'), { variant: 'warning' }); return; }
                if (!form.homeUrl) { toast(t('请输入应用着陆页'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("提交客户端信息")}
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
