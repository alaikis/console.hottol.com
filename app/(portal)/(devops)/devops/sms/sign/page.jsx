'use client';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/sms/sign — 短信签名管理（'use client' + React Query + HeroUI）
// 对齐 v1 SignGraph：签名列表 + 搜索 + 分页 + 新增/编辑签名 + 状态验证
// API：merchant/smssignlist / merchant/smssignadmin / merchant/smssignstate / merchant/smsapplist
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

const SIGN_TYPES = [
  { value: 0, label: '公司' },
  { value: 1, label: 'APP' },
  { value: 2, label: '网站' },
  { value: 3, label: '公众号或则小程序' },
  { value: 4, label: '商标' },
  { value: 5, label: '政府 / 机关 / 其他机构' },
];
const DOC_TYPES = [
  { value: 0, label: '三证合一' },
  { value: 1, label: '企业营业执照' },
  { value: 2, label: '组织机构代码证' },
  { value: 3, label: '社会信用代码证' },
  { value: 4, label: '应用后台管理截图' },
  { value: 5, label: '小程序设置页面截图' },
  { value: 6, label: '商标注册证' },
  { value: 7, label: '电商平台店铺名全称或简称（阿里云专用）' },
];

export default function SmsSignPage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 短信应用下拉（对齐 v1 getGraphs → merchant/smsapplist）
  var appsQuery = useQuery({
    queryKey: ['smsapps'],
    queryFn: function () {
      return apis.smsAppList({ pageNumber: 1, pageSize: 10000 });
    },
  });
  var apps = (appsQuery.data && appsQuery.data.data && appsQuery.data.data.data) || [];

  // 签名列表（对齐 v1 GetTable → merchant/smssignlist）
  var listQuery = useQuery({
    queryKey: ['smssigns', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.smsSignList(para);
    },
  });
  var signs = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交签名（对齐 v1 handle → merchant/smssignadmin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.smsSignAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(i18nText('签名信息提交成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['smssigns'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || i18nText('提交失败'), { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('提交失败'), { variant: 'error' });
    },
  });

  // 状态验证（对齐 v1 → merchant/smssignstate）
  var stateMutation = useMutation({
    mutationFn: function (id) {
      return apis.smsSignState(id);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(i18nText('签名已经通过审核'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['smssigns'] });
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

  var onSearch = function (params) {
    setKeyword(params || {});
    setPage(1);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    delete data.metadata;
    data.sms_app = data.sms_apps ? data.sms_apps.id : undefined;
    delete data.create_at;
    delete data.update_at;
    setEditCurr(data);
    setForm({
      name: data.name,
      domestic: data.domestic,
      sms_app: data.sms_app,
      sign_type: data.sign_type,
      document_type: data.document_type,
      proof_image: data.proof_image,
      sign_content: data.sign_content,
      is_self_method: data.is_self_method,
      commission_image: data.commission_image,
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
    { key: 'name', title: i18nText('签名名称') },
    { key: 'sms_app', title: i18nText('短信应用'), render: function (v, row) { return row.sms_apps ? row.sms_apps.name : '-' } },
    { key: 'sign_content', title: i18nText('签名') },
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
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{i18nText("签名编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: i18nText('状态验证'),
                content: i18nText('确认对该签名发起审核状态验证？'),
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
        title={i18nText("短信签名管理")}
        subTitle={i18nText("短信签名的管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {i18nText("新增签名")}
          </Button>
        }
      />

      {/* 搜索栏 */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap' }}>
        <Input
          placeholder={i18nText("签名名称")}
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
          dataSource={signs}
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

      {/* 新增/编辑签名 Modal（对齐 v1 destroyOnHidden，每次打开重置 form） */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{i18nText("短信签名管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={i18nText("签名名称")} placeholder={i18nText("请输入签名名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("签名使用区域")}</span>
                <RadioGroup
                  value={form.domestic === undefined ? undefined : String(form.domestic)}
                  onValueChange={function (v) { setField('domestic', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("中国大陆")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("海外（中国大陆之外）")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <SelectRoot label={i18nText("短信应用")} placeholder={i18nText("请选择短信应用")} selectedKey={form.sms_app ? String(form.sms_app) : null} onSelectionChange={function (s) { setField('sms_app', s === 'all' ? undefined : s); }}>
                <SelectTrigger><SelectValue placeholder={i18nText("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={i18nText("选项")}>
                  {apps.map(function (a) {
                    return <ListBox.Item key={a.id} id={String(a.id)}>{a.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <SelectRoot label={i18nText("签名类型")} placeholder={i18nText("请选择合适的签名类型")} selectedKey={form.sign_type === undefined ? null : String(form.sign_type)} onSelectionChange={function (s) { setField('sign_type', s === 'all' ? undefined : s); }}>
                <SelectTrigger><SelectValue placeholder={i18nText("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={i18nText("选项")}>
                  {SIGN_TYPES.map(function (t) {
                    return <ListBox.Item key={t.value} id={String(t.value)}>{i18nText(t.label)}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <SelectRoot label={i18nText("文档类型")} placeholder={i18nText("请选择合适的文档类型")} selectedKey={form.document_type === undefined ? null : String(form.document_type)} onSelectionChange={function (s) { setField('document_type', s === 'all' ? undefined : s); }}>
                <SelectTrigger><SelectValue placeholder={i18nText("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={i18nText("选项")}>
                  {DOC_TYPES.map(function (t) {
                    return <ListBox.Item key={t.value} id={String(t.value)}>{i18nText(t.label)}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <Input label={i18nText("证件图片")} placeholder={i18nText("请输入证件图片 URL（jpeg 格式）")} value={form.proof_image || ''} onValueChange={function (v) { setField('proof_image', v); }} />
              <Input label={i18nText("签名")} placeholder={i18nText("请输入签名")} value={form.sign_content || ''} onValueChange={function (v) { setField('sign_content', v); }} isDisabled={!!editCurr.id} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("签名用途")}</span>
                <RadioGroup
                  value={form.is_self_method === undefined ? undefined : String(form.is_self_method)}
                  onValueChange={function (v) { setField('is_self_method', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("自用")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("他用")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <Input label={i18nText("委托书")} placeholder={i18nText("请输入委托书图片 URL（选填）")} value={form.commission_image || ''} onValueChange={function (v) { setField('commission_image', v); }} />
              <TextArea label={i18nText("备注")} placeholder={i18nText("请输入备注（选填）")} value={form.remark || ''} onValueChange={function (v) { setField('remark', v); }} rows={3} />
            </div>
          </ModalBody>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '12px 16px', borderTop: '1px solid var(--border, #e8e8e8)' }}>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{i18nText("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(i18nText('请输入签名名称'), { variant: 'warning' }); return; }
                if (!form.sms_app) { toast(i18nText('请选择短信应用'), { variant: 'warning' }); return; }
                if (!form.sign_content) { toast(i18nText('请输入签名'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {i18nText("提交签名信息")}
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
