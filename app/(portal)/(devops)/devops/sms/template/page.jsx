'use client';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/sms/template — 短信模板管理（'use client' + React Query + HeroUI）
// 对齐 v1 SendTemplate：模板列表 + 搜索 + 分页 + 新增/编辑模板 + 状态验证
// API：merchant/smstemplatelist / merchant/smstemplateadmin / merchant/smstemplatestate / merchant/smsapplist
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer } from '@/components/Modal';
import { Input, TextArea, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

const SMS_TYPES = [
  { value: 0, label: '普通短信' },
  { value: 1, label: '营销短信' },
  { value: 3, label: '验证码（阿里专用）' },
  { value: 4, label: '国际短信（阿里专用）' },
];

export default function SmsTemplatePage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 短信应用下拉
  var appsQuery = useQuery({
    queryKey: ['smsapps'],
    queryFn: function () {
      return apis.smsAppList({ pageNumber: 1, pageSize: 10000 });
    },
  });
  var apps = (appsQuery.data && appsQuery.data.data && appsQuery.data.data.data) || [];

  // 模板列表
  var listQuery = useQuery({
    queryKey: ['smstemplates', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.smsTemplateList(para);
    },
  });
  var templates = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交模板
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.smsTemplateAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(i18nText('模板信息提交成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['smstemplates'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || i18nText('提交失败'), { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('提交失败'), { variant: 'error' });
    },
  });

  // 状态验证
  var stateMutation = useMutation({
    mutationFn: function (id) {
      return apis.smsTemplateState(id);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(i18nText('模板已经通过审核'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['smstemplates'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || i18nText('审核未通过'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('审核失败'), { variant: 'error' });
      confirm.close();
    },
  });

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    delete data.metadata;
    data.sms_app = data.sms_apps ? data.sms_apps.id : undefined;
    delete data.create_at;
    delete data.update_at;
    setEditCurr(data);
    setForm({
      name: data.name,
      sms_app: data.sms_app,
      sms_type: data.sms_type,
      template: data.template,
      remark: data.remark,
    });
    setEditShow(true);
  };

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
    { key: 'name', title: i18nText('模板名称') },
    { key: 'app', title: i18nText('短信应用'), render: function (v, row) { return row.sms_apps ? row.sms_apps.name : '-' } },
    { key: 'template', title: i18nText('短信模板'), render: function (v) {
        return <span style={{ wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>{v || '-'}</span>;
      } },
    { key: 'sms_type', title: i18nText('短信类型'), render: function (v) {
        var found = SMS_TYPES.find(function (t) { return t.value === v; });
        return found ? i18nText(found.label) : i18nText('普通短信');
      } },
    { key: 'platform', title: i18nText('平台'), render: function (v, row) { return row.sms_apps && row.sms_apps.graph ? row.sms_apps.graph.name : '-' } },
    { key: 'synced', title: i18nText('已推送'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? i18nText('是') : i18nText('否')}</span>;
      } },
    { key: 'state', title: i18nText('审核通过'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? i18nText('是') : i18nText('否')}</span>;
      } },
    { key: 'actions', title: i18nText('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{i18nText("模板编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: i18nText('状态验证'),
                content: i18nText('确认对该模板发起审核状态验证？'),
                danger: false,
                onOk: function () { stateMutation.mutate(row.id); },
                onCancel: confirm.close,
                loading: stateMutation.isPending,
              });
            }}>{i18nText("状态验证")}</Button>
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={i18nText("短信模板")}
        subTitle={i18nText("短信模板统一管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {i18nText("新增短信模板")}
          </Button>
        }
      />

      {/* 搜索栏 */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder={i18nText("模板名称")}
          style={{ width: 200 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <SelectRoot
          placeholder={i18nText("短信应用")}
          style={{ width: 200 }}
          selectedKey={keyword.Sms_Apps__Id ? String(keyword.Sms_Apps__Id) : null}
          onSelectionChange={function (s) { setKeyword(function (k) { var n = Object.assign({}, k); if (s === 'all' || !s) delete n.Sms_Apps__Id; else n.Sms_Apps__Id = s; return n; }); }}
        >
          <SelectTrigger><SelectValue placeholder={i18nText("请选择")} /></SelectTrigger>
          <SelectPopover><ListBox aria-label={i18nText("选项")}>
            {apps.map(function (a) {
              return <ListBox.Item key={a.id} id={String(a.id)}>{a.name}<ListBox.ItemIndicator /></ListBox.Item>;
            })}
          </ListBox></SelectPopover>
        </SelectRoot>
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{i18nText("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || i18nText('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={templates}
          columns={columns}
          loading={listQuery.isFetching}
          pagination={false}
          pageSize={pageSize}
        />
      )}

      {total > pageSize && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0' }}>
          <Button size="sm" variant="flat" isDisabled={page <= 1} onPress={function () { setPage(function (p) { return p - 1; }) }}>{i18nText("上一页")}</Button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
            {i18nText("第")} {page} {i18nText("页 / 共")} {Math.ceil(total / pageSize)} {i18nText("页")}
          </span>
          <Button size="sm" variant="flat" isDisabled={page >= Math.ceil(total / pageSize)} onPress={function () { setPage(function (p) { return p + 1; }) }}>{i18nText("下一页")}</Button>
        </div>
      )}

      {/* 新增/编辑模板 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{i18nText("短信模板管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={i18nText("模板名称")} placeholder={i18nText("请输入短信模板名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot label={i18nText("短信应用")} placeholder={i18nText("请选择短信应用")} selectedKey={form.sms_app ? String(form.sms_app) : null} onSelectionChange={function (s) { setField('sms_app', s === 'all' ? undefined : s); }}>
                <SelectTrigger><SelectValue placeholder={i18nText("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={i18nText("选项")}>
                  {apps.map(function (a) {
                    return <ListBox.Item key={a.id} id={String(a.id)}>{a.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("短信类型")}</span>
                <RadioGroup
                  value={form.sms_type === undefined ? undefined : String(form.sms_type)}
                  onValueChange={function (v) { setField('sms_type', parseInt(v, 10)); }}
                >
                  {SMS_TYPES.map(function (t) {
                    return <Radio key={t.value} value={String(t.value)}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText(t.label)}</Radio.Content></Radio>;
                  })}
                </RadioGroup>
              </div>
              <TextArea
                label={i18nText("短信模板")}
                placeholder={i18nText("请输入短信模板")}
                value={form.template || ''}
                onValueChange={function (v) { setField('template', v); }}
                rows={8}
                description={i18nText('示例：{1}为您的登陆验证码，请于{2}分钟内填写，如非本人操作，请忽略本短信。')}
              />
              <TextArea
                label={i18nText("模板备注")}
                placeholder={i18nText("请输入模板备注")}
                value={form.remark || ''}
                onValueChange={function (v) { setField('remark', v); }}
                rows={3}
              />
            </div>
          </ModalBody>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 16px', borderTop: '1px solid var(--border, #e8e8e8)' }}>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{i18nText("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(i18nText('请输入模板名称'), { variant: 'warning' }); return; }
                if (!form.sms_app) { toast(i18nText('请选择短信应用'), { variant: 'warning' }); return; }
                if (!form.template) { toast(i18nText('请输入短信模板'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {i18nText("提交短信模板信息")}
            </Button>
          </div>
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
