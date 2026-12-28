'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/ses/domain — 邮件域名管理（'use client' + React Query + HeroUI）
// 对齐 v1 SesDomains：域名列表 + 搜索 + 分页 + 新增/编辑域名 + 配置参数 + 状态检测
// API：merchant/sesdomainlist / merchant/sesdomainadmin / merchant/sesdomainattributes / merchant/sesdomainstate / merchant/specuse/auths
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function SesDomainPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [attrShow, setAttrShow] = useState(false);
  var [attrRow, setAttrRow] = useState(null);

  // 授权通道（对齐 v1 getGraphs → merchant/specuse/auths service=SESChannels）
  var channelsQuery = useQuery({
    queryKey: ['specuse', 'SESChannels'],
    queryFn: function () {
      return apis.specUseAuths({ code: 'DevConfig', service: 'SESChannels', pageNumber: 1, pageSize: 10000 });
    },
  });
  var channels = (channelsQuery.data && channelsQuery.data.data && channelsQuery.data.data.data) || [];

  // 域名列表
  var listQuery = useQuery({
    queryKey: ['sesdomains', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.sesDomainList(para);
    },
  });
  var domains = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 配置参数查询（对齐 v1 → merchant/sesdomainattributes）
  var attrsQuery = useQuery({
    queryKey: ['sesattrs', attrRow ? attrRow.id : null],
    queryFn: function () {
      return apis.sesDomainAttributes(attrRow.id);
    },
    enabled: !!attrRow,
  });
  var attributes = (attrsQuery.data && attrsQuery.data.data && attrsQuery.data.data.data) || [];

  // 提交域名（对齐 v1 Handle → merchant/sesdomainadmin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.sesDomainAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(t('邮件域名信息提交成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['sesdomains'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('提交失败'), { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('提交失败'), { variant: 'error' });
    },
  });

  // 状态检测（对齐 v1 → merchant/sesdomainstate）
  var stateMutation = useMutation({
    mutationFn: function (id) {
      return apis.sesDomainState(id);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.ok) {
        toast(t('域名审核通过，现在可增加发件帐户'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['sesdomains'] });
      } else {
        toast(t('域名审核中，请耐心等待'), { variant: 'warning' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('状态检测失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({});
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('备注名称') },
    { key: 'domain', title: t('域名') },
    { key: 'channel', title: t('授权通道'), render: function (v, row) { return row.graph ? row.graph.name : '-' } },
    { key: 'platform', title: t('授权平台'), render: function (v, row) { return row.graph && row.graph.grant ? row.graph.grant.name : '-' } },
    { key: 'state', title: t('审核通过'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () {
              setAttrRow(row);
              setAttrShow(true);
            }}>{t("配置参数")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: t('状态检测'),
                content: t('确认对该域名发起审核状态检测？'),
                danger: false,
                onOk: function () { stateMutation.mutate(row.id); },
                onCancel: confirm.close,
                loading: stateMutation.isPending,
              });
            }}>{t("状态检测")}</Button>
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("邮件域名管理")}
        subTitle={t("可对邮件域名进行新增，编辑，认证等操作")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增域名")}
          </Button>
        }
      />

      {/* 搜索栏 */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder={t("备注名称")}
          style={{ width: 180 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Input
          placeholder={t("邮件域名")}
          style={{ width: 180 }}
          value={keyword.domain__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { domain__contains: v }); }); }}
        />
        <SelectRoot
          placeholder={t("应用通道")}
          style={{ width: 180 }}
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
          dataSource={domains}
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

      {/* 新增域名 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("邮件域名管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("显示名称")} placeholder={t("请输入显示名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot
                label={t("邮件平台")}
                placeholder={t("请选择合理的邮件平台")}
                selectedKey={form.graph ? String(form.graph) : null}
                onSelectionChange={function (s) { setField('graph', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {channels.map(function (c) {
                    return <ListBox.Item key={c.id} id={String(c.id)}>{c.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <Input label={t("域名")} placeholder={t("请输入你的邮件域名")} value={form.domain || ''} onValueChange={function (v) { setField('domain', v); }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入显示名称'), { variant: 'warning' }); return; }
                if (!form.graph) { toast(t('请选择合理的邮件平台'), { variant: 'warning' }); return; }
                if (!form.domain) { toast(t('请输入你的邮件域名'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("提交邮件域名信息")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 配置参数 Modal（对齐 v1 attrtable） */}
      <ModalRoot isOpen={attrShow} onClose={function () { setAttrShow(false); setAttrRow(null); }} size="lg">
        <ModalContainer>
          <ModalHeader>{t("域名解析配置参数")}</ModalHeader>
          <ModalBody>
            {attrsQuery.isLoading ? (
              <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="md" /></div>
            ) : (
              <div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border, #e8e8e8)' }}>
                      <th style={{ padding: '8px', textAlign: 'left', fontWeight: 600 }}>{t("解析类型")}</th>
                      <th style={{ padding: '8px', textAlign: 'left', fontWeight: 600 }}>{t("所属域名")}</th>
                      <th style={{ padding: '8px', textAlign: 'left', fontWeight: 600 }}>{t("解析值")}</th>
                      <th style={{ padding: '8px', textAlign: 'left', fontWeight: 600 }}>{t("生效")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attributes.map(function (a, idx) {
                      return (
                        <tr key={idx} style={{ borderBottom: '1px solid var(--border, #e8e8e8)' }}>
                          <td style={{ padding: 8 }}>{a.Type || a.type || '-'}</td>
                          <td style={{ padding: 8 }}>{a.SendDomain || a.SendDomain || '-'}</td>
                          <td style={{ padding: 8, wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>{a.ExpectedValue || a.ExpectedValue || '-'}</td>
                          <td style={{ padding: 8 }}>
                            <span style={{ color: a.Status ? 'var(--success, #16a34a)' : 'var(--danger, #ef4444)' }}>
                              {a.Status ? t('是') : t('否')}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setAttrShow(false); setAttrRow(null); }}>{t("关闭")}</Button>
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
