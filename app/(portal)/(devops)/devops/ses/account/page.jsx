'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/ses/account — 邮件帐户管理（'use client' + React Query + HeroUI）
// 对齐 v1 SESAccounts：帐户列表 + 搜索 + 分页 + 新增/编辑帐户 + 发送测试邮件
// API：merchant/ses/account/list / merchant/sesaccountadmin / merchant/sesdomainlist / merchant/sessend
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function SesAccountPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [sendShow, setSendShow] = useState(false);
  var [sendCurr, setSendCurr] = useState({});
  var [sendForm, setSendForm] = useState({});

  // 域名下拉（对齐 v1 getGraphs → merchant/sesdomainlist）
  var domainsQuery = useQuery({
    queryKey: ['sesdomains'],
    queryFn: function () {
      return apis.sesDomainList({ pageNumber: 1, pageSize: 10000 });
    },
  });
  var domains = (domainsQuery.data && domainsQuery.data.data && domainsQuery.data.data.data) || [];

  // 帐户列表
  var listQuery = useQuery({
    queryKey: ['sesaccounts', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.sesAccountList(para);
    },
  });
  var accounts = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交帐户（对齐 v1 handle → merchant/sesaccountadmin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.sesAccountAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.ok) {
        toast(t('邮箱地址申请成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['sesaccounts'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('申请失败'), { variant: 'warning' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('申请失败'), { variant: 'error' });
    },
  });

  // 发送测试邮件（对齐 v1 → merchant/sessend）
  var sendMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload, { account: sendCurr.id });
      return apis.sesSend(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.ok) {
        toast(t('邮件发送成功，请查收'), { variant: 'success' });
        setSendShow(false);
        setSendCurr({});
        setSendForm({});
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('无法发起请求'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('发送失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({});
    setEditShow(true);
  };

  var openSend = function (row) {
    setSendCurr(row);
    setSendForm({ subject: '', content: '', destination: '' });
    setSendShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var setSendField = function (key, value) {
    setSendForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('备注名称') },
    { key: 'sender', title: t('发件人') },
    { key: 'domain', title: t('域名'), render: function (v, row) { return row.domain ? row.domain.domain : '-' } },
    { key: 'email_address', title: t('邮件地址') },
    { key: 'state', title: t('审核通过'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <Button size="sm" variant="light" onPress={function () { openSend(row); }}>
            {t("发送测试")}
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("邮件帐户")}
        subTitle={t("发件邮件地址统一管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增邮箱帐户")}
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
          placeholder={t("域名")}
          style={{ width: 200 }}
          selectedKey={keyword.domain ? String(keyword.domain) : null}
          onSelectionChange={function (s) { setKeyword(function (k) { var n = Object.assign({}, k); if (s === 'all' || !s) delete n.domain; else n.domain = s; return n; }); }}
        >
          <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
          <SelectPopover><ListBox aria-label={t("选项")}>
            {domains.map(function (d) {
              return <ListBox.Item key={d.id} id={String(d.id)}>{d.domain ? d.domain + ' - ' + (d.name || '') : String(d.id)}<ListBox.ItemIndicator /></ListBox.Item>;
            })}
          </ListBox></SelectPopover>
        </SelectRoot>
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={accounts}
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

      {/* 新增帐户 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("发件人管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("发件人名称")} placeholder={t("请输入发件人名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot
                label={t("邮件域名")}
                placeholder={t("请选择邮件域名")}
                selectedKey={form.domain ? String(form.domain) : null}
                onSelectionChange={function (s) { setField('domain', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {domains.map(function (d) {
                    return <ListBox.Item key={d.id} id={String(d.id)}>{(d.domain ? d.domain : '') + ' - ' + (d.name || '')}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <Input label={t("发件帐户")} placeholder={t("请输入发件帐户")} description={t("不包含 @domain.com")} value={form.email_address || ''} onValueChange={function (v) { setField('email_address', v); }} />
              <Input label={t("发件人")} placeholder={t("请输入发件人")} description={t("如：洛河集团")} value={form.sender || ''} onValueChange={function (v) { setField('sender', v); }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入发件人名称'), { variant: 'warning' }); return; }
                if (!form.domain) { toast(t('请选择邮件域名'), { variant: 'warning' }); return; }
                if (!form.email_address) { toast(t('请输入发件帐户'), { variant: 'warning' }); return; }
                if (!form.sender) { toast(t('请输入发件人'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("提交发件人信息")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 发送测试 Modal */}
      <ModalRoot isOpen={sendShow} onClose={function () { setSendShow(false); setSendCurr({}); }}>
        <ModalContainer>
          <ModalHeader>{t("发送测试邮件")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("邮件主题")} placeholder={t("请输入邮件主题")} value={sendForm.subject || ''} onValueChange={function (v) { setSendField('subject', v); }} />
              <TextArea label={t("邮件内容")} placeholder={t("请输入邮件内容")} value={sendForm.content || ''} onValueChange={function (v) { setSendField('content', v); }} rows={8} />
              <TextArea label={t("收件人")} placeholder={t("请输入收件人")} description={t("多个邮箱使用英文逗号分隔")} value={sendForm.destination || ''} onValueChange={function (v) { setSendField('destination', v); }} rows={3} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setSendShow(false); setSendCurr({}); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={sendMutation.isPending}
              onPress={function () {
                if (!sendForm.subject) { toast(t('请输入邮件主题'), { variant: 'warning' }); return; }
                if (!sendForm.content) { toast(t('请输入邮件内容'), { variant: 'warning' }); return; }
                if (!sendForm.destination) { toast(t('请输入收件人'), { variant: 'warning' }); return; }
                sendMutation.mutate(sendForm);
              }}
            >
              {t("发送测试邮件")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
