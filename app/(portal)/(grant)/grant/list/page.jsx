'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /grant/list — 授权集中管理（'use client' + React Query + HeroUI）
// 对齐 v1 GrantList：授权列表 + 搜索 + 分页 + 新增/编辑授权（动态字段 + 公司/关联渠道联动）
// API：grant/authorize/list / admin / grant/group/list / grant/endpoint/list / grant/endpoint/field / enterprise/company/list / grant/oauth
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';
import HttpPost from '@/lib/request';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function GrantListPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [property, setProperty] = useState({});
  var [selectGrant, setSelectGrant] = useState(null);
  var [refGrants, setRefGrants] = useState([]);
  var [refGrantId, setRefGrantId] = useState(null);

  // 授权分组（对齐 v1 GetGrantGroups → grant/group/list）
  var groupsQuery = useQuery({
    queryKey: ['grantGroups'],
    queryFn: function () {
      return HttpPost('grant/group/list', { pageNumber: 1, pageSize: 100 });
    },
  });
  var groups = (groupsQuery.data && groupsQuery.data.data && groupsQuery.data.data.data) || [];

  // 授权渠道（对齐 v1 GetGrants → grant/endpoint/list）
  var endpointsQuery = useQuery({
    queryKey: ['grantEndpoints'],
    queryFn: function () {
      return HttpPost('grant/endpoint/list', {});
    },
  });
  var endpoints = (endpointsQuery.data && endpointsQuery.data.data) || [];

  // 公司列表（对齐 v1 companySync → enterprise/company/list）
  var companiesQuery = useQuery({
    queryKey: ['companies'],
    queryFn: function () {
      return apis.companyFiletr({ pageNumber: 1, pageSize: 100 });
    },
  });
  var companies = (companiesQuery.data && companiesQuery.data.data && companiesQuery.data.data.data) || [];

  // 动态字段（对齐 v1 GetGrantFields → grant/endpoint/field）
  var fieldsQuery = useQuery({
    queryKey: ['grantFields', form.grant],
    queryFn: function () {
      return HttpPost('grant/endpoint/field', { Grants: form.grant });
    },
    enabled: !!form.grant,
  });
  var grantFields = (fieldsQuery.data && fieldsQuery.data.data) || [];

  // 关联渠道（对齐 v1 getRefAuthorize → grant/authorize/list grant_id=...）
  var refQuery = useQuery({
    queryKey: ['refGrants', refGrantId],
    queryFn: function () {
      return HttpPost('grant/authorize/list', { pageNumber: 1, pageSize: 100, grant_id: refGrantId });
    },
    enabled: !!refGrantId,
  });
  var refGrantList = (refQuery.data && refQuery.data.data && refQuery.data.data.data) || [];

  // 授权列表（对齐 v1 getTablePage → grant/authorize/list）
  var listQuery = useQuery({
    queryKey: ['grantAuths', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return HttpPost('grant/authorize/list', para);
    },
  });
  var auths = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交授权（对齐 v1 Handle → grant/authorize/admin，property 字段序列化）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload, { property: Object.assign({}, property) });
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return HttpPost('grant/authorize/admin', para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('授权信息提交成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        setProperty({});
        setSelectGrant(null);
        setRefGrants([]);
        setRefGrantId(null);
        queryClient.invalidateQueries({ queryKey: ['grantAuths'] });
        // 后端可能返回 url（OAuth 跳转）
        if (res.data.data && res.data.data.url) {
          var w = window.open(res.data.data.url, '_blank');
          if (w) { w.opener = null; w.blur(); }
        }
      } else {
        toast((res.data && res.data.msg) || t('提交失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('提交失败'), { variant: 'error' });
    },
  });

  // OAuth 重新授权（对齐 v1 → grant/oauth）
  var oauthMutation = useMutation({
    mutationFn: function (grantId) {
      return apis.makeOauth(grantId);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.url) {
        var w = window.open(res.data.data.url, '_blank');
        if (w) { w.opener = null; w.blur(); }
      } else {
        toast(t('发起 OAuth2.0 重新授权失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('请求失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({});
    setProperty({});
    setSelectGrant(null);
    setRefGrants([]);
    setRefGrantId(null);
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    // 展开 property 到顶层字段
    if (data.property) {
      try {
        var prop = JSON.parse(data.property);
        var protectedFields = ['id', 'grant', 'group', 'name', 'company', 'ref_primary_key'];
        Object.keys(prop).forEach(function (k) {
          if (protectedFields.indexOf(k) === -1) data[k] = prop[k];
        });
      } catch (e) { /* ignore */ }
      delete data.property;
    }
    if (data.grant && data.grant.id !== undefined) {
      setSelectGrant(data.grant);
      data.grant = data.grant.id;
    }
    if (data.group && data.group.id !== undefined) data.group = data.group.id;
    if (data.company && data.company.id !== undefined) data.company = data.company.id;
    // 关联渠道
    if (data.grant && data.grant.ref_channel && data.grant.ref_channel.id) {
      setRefGrantId(data.grant.ref_channel.id);
    } else {
      setRefGrantId(null);
    }
    setEditCurr(data);
    setForm(data);
    setProperty({});
    setEditShow(true);
  };

  var onGrantChange = function (grantKey) {
    var gid = grantKey === 'all' ? undefined : grantKey;
    setField('grant', gid);
    setProperty({});
    var found = endpoints.find(function (e) { return String(e.id) === String(gid); });
    setSelectGrant(found || null);
    if (found && found.ref_channel && found.ref_channel.id) {
      setRefGrantId(found.ref_channel.id);
    } else {
      setRefGrantId(null);
    }
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var setProp = function (key, value) {
    setProperty(function (p) { return Object.assign({}, p, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('授权名称') },
    { key: 'grant', title: t('授权渠道'), render: function (v, row) { return row.grant ? row.grant.name : t('无') } },
    { key: 'group', title: t('渠道分组'), render: function (v, row) { return row.group ? row.group.name : t('无') } },
    { key: 'systemGroup', title: t('系统分类'), render: function (v, row) { return row.grant && row.grant.systemGroup ? row.grant.systemGroup.name : t('无') } },
    { key: 'createAt', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            {row.grant && row.grant.oauth && (
              <Button size="sm" variant="light" onPress={function () {
                confirm.open({
                  open: true,
                  title: t('重新授权'),
                  content: t('确认对该授权发起 OAuth2.0 重新授权？'),
                  danger: false,
                  onOk: function () { oauthMutation.mutate(row.id); },
                  onCancel: confirm.close,
                  loading: oauthMutation.isPending,
                });
              }}>{t("重新授权")}</Button>
            )}
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("授权集中管理")}
        subTitle={t("授权集中化分组管理，可通过管理中心统一授权，也可通过 API 管理授权以方便多系统管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增授权")}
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
          placeholder={t("请输入授权名称关键词...")}
          style={{ width: 240 }}
          value={keyword.name__icontains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__icontains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("分组搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={auths}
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

      {/* 新增/编辑授权 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("授权管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("授权名称")} placeholder={t("请输入授权名称...")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot
                label={t("授权通道")}
                placeholder={t("请选择授权通道...")}
                selectedKey={form.grant ? String(form.grant) : null}
                isDisabled={!!editCurr.id}
                onSelectionChange={onGrantChange}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {endpoints.map(function (e) {
                    return <ListBox.Item key={e.id} id={String(e.id)}>{e.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              {selectGrant && selectGrant.company_required && (
                <SelectRoot
                  label={t("锚定公司")}
                  placeholder={t("请选择锚定公司...")}
                  selectedKey={form.company ? String(form.company) : null}
                  onSelectionChange={function (s) { setField('company', s === 'all' ? undefined : s); }}
                >
                  <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                  <SelectPopover><ListBox aria-label={t("选项")}>
                    {companies.map(function (c) {
                      return <ListBox.Item key={c.id} id={String(c.id)}>{c.name}<ListBox.ItemIndicator /></ListBox.Item>;
                    })}
                  </ListBox></SelectPopover>
                </SelectRoot>
              )}
              {refGrantList.length > 0 && (
                <SelectRoot
                  label={t("关联渠道")}
                  placeholder={t("请选择关联渠道...")}
                  selectedKey={form.ref_primary_key ? String(form.ref_primary_key) : null}
                  isDisabled={!!editCurr.id && !!form.ref_primary_key && refGrantList.some(function (r) { return String(r.id) === String(form.ref_primary_key); })}
                  onSelectionChange={function (s) { setField('ref_primary_key', s === 'all' ? undefined : s); }}
                >
                  <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                  <SelectPopover><ListBox aria-label={t("选项")}>
                    {refGrantList.map(function (r) {
                      return <ListBox.Item key={r.id} id={String(r.id)}>{r.name}<ListBox.ItemIndicator /></ListBox.Item>;
                    })}
                  </ListBox></SelectPopover>
                </SelectRoot>
              )}
              {/* 动态字段（对齐 v1 grantFields：select/radio/boolean/textarea/input） */}
              {grantFields.map(function (f) {
                var fixValues = [];
                if (f.fixValue) {
                  try { fixValues = JSON.parse(f.fixValue); } catch (e) { fixValues = []; }
                }
                var fieldVal = property[f.field] !== undefined ? property[f.field] : (form[f.field] !== undefined ? form[f.field] : undefined);
                if (f.formType === 'select') {
                  return (
                    <SelectRoot
                      key={f.field}
                      label={f.name}
                      placeholder={f.placeHolder || ''}
                      description={f.help || ''}
                      selectedKey={fieldVal !== undefined && fieldVal !== null ? String(fieldVal) : null}
                      onSelectionChange={function (s) { setProp(f.field, s === 'all' ? undefined : s); }}
                    >
                      <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                      <SelectPopover><ListBox aria-label={t("选项")}>
                        {fixValues.map(function (v, idx) {
                          return <ListBox.Item key={idx} id={String(idx)}>{v.key}<ListBox.ItemIndicator /></ListBox.Item>;
                        })}
                      </ListBox></SelectPopover>
                    </SelectRoot>
                  );
                }
                if (f.formType === 'radio') {
                  return (
                    <div key={f.field}>
                      <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{f.name}</span>
                      <RadioGroup
                        value={fieldVal !== undefined ? String(fieldVal) : null}
                        onValueChange={function (v) { setProp(f.field, v); }}
                      >
                        {fixValues.map(function (v, idx) {
                          return <Radio key={idx} value={String(v.value)}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{v.key}</Radio.Content></Radio>;
                        })}
                      </RadioGroup>
                    </div>
                  );
                }
                if (f.formType === 'boolean' || f.formType === 'bool') {
                  return (
                    <div key={f.field}>
                      <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{f.name}</span>
                      <RadioGroup
                        value={fieldVal === undefined || fieldVal === null ? null : String(fieldVal)}
                        onValueChange={function (v) { setProp(f.field, v === 'true'); }}
                      >
                        <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("是")}</Radio.Content></Radio>
                        <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("否")}</Radio.Content></Radio>
                      </RadioGroup>
                    </div>
                  );
                }
                if (f.formType === 'textarea') {
                  return (
                    <TextArea
                      key={f.field}
                      label={f.name}
                      placeholder={f.placeHolder || ''}
                      description={f.help || ''}
                      value={fieldVal || ''}
                      onValueChange={function (v) { setProp(f.field, v); }}
                      rows={f.rows || 4}
                    />
                  );
                }
                return (
                  <Input
                    key={f.field}
                    label={f.name}
                    placeholder={f.placeHolder || ''}
                    description={f.help || ''}
                    value={fieldVal || ''}
                    onValueChange={function (v) { setProp(f.field, v); }}
                  />
                );
              })}
              <SelectRoot
                label={t("授权分组")}
                placeholder={t("请选择授权分组...")}
                selectedKey={form.group ? String(form.group) : null}
                onSelectionChange={function (s) { setField('group', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {groups.map(function (g) {
                    return <ListBox.Item key={g.id} id={String(g.id)}>{g.name}<ListBox.ItemIndicator /></ListBox.Item>;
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
                if (!form.name) { toast(t('请输入授权名称'), { variant: 'warning' }); return; }
                if (!form.grant) { toast(t('请选择授权渠道'), { variant: 'warning' }); return; }
                if (!form.group) { toast(t('请选择授权分组'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("提交授权信息")}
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
