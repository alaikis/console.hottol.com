'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /comm/msg-push/consumer — 授权受众管理（'use client' + React Query + HeroUI）
// 对齐 v1 Consumer：受众列表 + 搜索 + 分页 + 新增/编辑受众 + 发送测试消息
// API：message/push/audience/list / message/push/audience/modify / message/push/chanenl/list / message/push/message/send
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function MsgPushConsumerPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [testShow, setTestShow] = useState(false);
  var [testCurr, setTestCurr] = useState(null);
  var [testForm, setTestForm] = useState({});

  // 通道下拉（对齐 v1 audienceChannelSync → message/push/chanenl/list）
  var channelsQuery = useQuery({
    queryKey: ['pushChannelsAll'],
    queryFn: function () {
      return apis.messagePushChannelList({ pageNumber: 1, pageSize: 2000 });
    },
  });
  var channels = (channelsQuery.data && channelsQuery.data.data && channelsQuery.data.data.data) || [];

  // 受众列表（对齐 v1 → message/push/audience/list）
  var listQuery = useQuery({
    queryKey: ['pushAudiences', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.messagePushAudienceList(para);
    },
  });
  var audiences = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交受众（对齐 v1 → message/push/audience/modify）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.messagePushAudienceModify(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('提交信息成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['pushAudiences'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('提交失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('提交失败'), { variant: 'error' });
    },
  });

  // 发送测试（对齐 v1 → message/push/message/send）
  var testMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (testCurr.id) para.account_id = testCurr.id;
      return apis.messagePushSend(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('消息推送成功'), { variant: 'success' });
        setTestShow(false);
        setTestCurr(null);
        setTestForm({});
      } else {
        toast((res.data && res.data.msg) || t('推送失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('推送失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({ state: true, is_group: false });
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.push_channel = data.push_channel ? data.push_channel.id : undefined;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var openTest = function (row) {
    setTestCurr(row);
    setTestForm({ msg_type: 'text', arguments: '' });
    setTestShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'show_name', title: t('受众姓名') },
    { key: 'user_name', title: t('推送平台用户名') },
    { key: 'push_channel', title: t('推送渠道'), render: function (v, row) {
        return row.push_channel ? row.push_channel.name : '-';
      } },
    { key: 'msg_channel', title: t('消息通道'), render: function (v, row) {
        return row.push_channel && row.push_channel.authorize_channel ? row.push_channel.authorize_channel.name : '-';
      } },
    { key: 'created_time', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'state', title: t('可用'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () { openTest(row); }}>{t("发送测试")}</Button>
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("授权受众管理")}
        subTitle={t("针对目标用户群进行许可式授权")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增授权")}
          </Button>
        }
      />

      {/* 提示 */}
      <div style={{ color: 'var(--text-tertiary, #737373)', fontSize: 11, marginBottom: 16 }}>
        {t("免费用户可管理至多 2000 个许可式授权受众")}
      </div>

      {/* 搜索栏 */}
      <div
        style={{
          display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap',
          padding: 'var(--space-md, 16px)', border: '1px solid var(--border, #e8e8e8)',
          borderRadius: 'var(--radius, 8px)', background: 'var(--bg-secondary, #fafafa)',
        }}
      >
        <Input
          placeholder={t("用户名称")}
          style={{ width: 160 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Input
          placeholder={t("用户显示名称")}
          style={{ width: 160 }}
          value={keyword.show_name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { show_name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("快速搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={audiences}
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

      {/* 新增/编辑受众 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("目标受众在线管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("目标受众名称")} placeholder={t("目标受众名称")} value={form.show_name || ''} onValueChange={function (v) { setField('show_name', v); }} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("群组受众")}</span>
                <RadioGroup
                  value={form.is_group === undefined ? undefined : String(form.is_group)}
                  onValueChange={function (v) { setField('is_group', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("群组")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("个人")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <Input label={t("目标受众帐户")} placeholder={t("目标受众帐户")} value={form.user_name || ''} onValueChange={function (v) { setField('user_name', v); }} />
              <Input label={t("目标受众唯一 id")} placeholder={t("目标受众唯一 id")} value={form.user_unique_id || ''} onValueChange={function (v) { setField('user_unique_id', v); }} />
              <SelectRoot
                label={t("受众渠道")}
                placeholder={t("请选择受众渠道")}
                selectedKey={form.push_channel ? String(form.push_channel) : null}
                onSelectionChange={function (s) { setField('push_channel', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {channels.map(function (c) {
                    return <ListBox.Item key={c.id} id={String(c.id)}>{c.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("目标受众状态")}</span>
                <RadioGroup
                  value={form.state === undefined ? undefined : String(form.state)}
                  onValueChange={function (v) { setField('state', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("可用")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("禁用")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.show_name) { toast(t('请输入目标受众名称'), { variant: 'warning' }); return; }
                if (!form.user_name) { toast(t('请输入目标受众帐户'), { variant: 'warning' }); return; }
                if (!form.push_channel) { toast(t('请选择受众渠道'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("立即提交")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 发送测试 Modal */}
      <ModalRoot isOpen={testShow} onClose={function () { setTestShow(false); setTestCurr(null); }}>
        <ModalContainer>
          <ModalHeader>{t("受众消息发送测试")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <small style={{ color: 'var(--text-tertiary, #737373)' }}>{t("使用当前通道实时推送信息到用户")}</small>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("消息类型")}</span>
                <RadioGroup
                  value={testForm.msg_type || undefined}
                  onValueChange={function (v) { setTestForm(function (f) { return Object.assign({}, f, { msg_type: v }); }); }}
                >
                  <Radio value="text"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("文本内容")}</Radio.Content></Radio>
                  <Radio value="video"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("视频链接")}</Radio.Content></Radio>
                  <Radio value="image"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("图片链接")}</Radio.Content></Radio>
                  <Radio value="file"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("文件链接")}</Radio.Content></Radio>
                  <Radio value="html"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>HTML</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <TextArea
                label={t("消息内容")}
                placeholder={t("消息内容")}
                value={testForm.arguments || ''}
                onValueChange={function (v) { setTestForm(function (f) { return Object.assign({}, f, { arguments: v }); }); }}
                rows={10}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setTestShow(false); setTestCurr(null); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={testMutation.isPending}
              onPress={function () {
                if (!testForm.msg_type) { toast(t('请选择消息类型'), { variant: 'warning' }); return; }
                if (!testForm.arguments) { toast(t('请输入消息内容'), { variant: 'warning' }); return; }
                testMutation.mutate(testForm);
              }}
            >
              {t("立即推送")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
