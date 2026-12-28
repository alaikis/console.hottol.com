'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /comm/msg-push/channel — 消息推送通道管理（'use client' + React Query + HeroUI）
// 对齐 v1 Channels：通道列表 + 搜索 + 分页 + 注册/编辑通道（子通道联动）
// API：message/push/chanenl/list / message/push/chanenl/modify / merchant/specuse/auths（MsgBot）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

// 子通道定义（对齐 v1 subChanenls()，按 grant.code 分组）
var SUB_CHANNELS = {
  Pushplus: [
    { value: 'wechat', label: '微信公众号渠道', desc: '免费' },
    { value: 'webhook', label: '第三方 webhook 渠道', desc: '免费；支持企业微信、钉钉、飞书、bark、Gotify、腾讯轻联、集简云、server酱、IFITT、WxPusher、自定义' },
    { value: 'cp', label: '企业微信应用渠道', desc: '免费' },
    { value: 'mail', label: '邮箱渠道', desc: '免费' },
    { value: 'sms', label: '短信渠道', desc: '收费；成功发送1条短信需要10积分（0.1元）' },
    { value: 'voice', label: '语音渠道', desc: '收费；接通1次语音呼叫需要30积分（0.3元）' },
    { value: 'extension', label: '插件渠道', desc: '免费；支持浏览器扩展插件和桌面应用程序' },
    { value: 'app', label: 'App 渠道', desc: '免费；支持安卓、鸿蒙、iOS 系统' },
  ],
};

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function MsgPushChannelPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 授权终端（对齐 v1 availableAuthorizeSync → merchant/specuse/auths code=channel service=MsgBot）
  var authsQuery = useQuery({
    queryKey: ['pushAuths'],
    queryFn: function () {
      return apis.systemConfigureAuthorizes({ pageNumber: 1, pageSize: 2000, code: 'channel', service: 'MsgBot' });
    },
  });
  var auths = (authsQuery.data && authsQuery.data.data && authsQuery.data.data.data) || [];

  // 通道列表（对齐 v1 → message/push/chanenl/list）
  var listQuery = useQuery({
    queryKey: ['pushChannels', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.messagePushChannelList(para);
    },
  });
  var channels = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 子通道（对齐 v1 getSubChannel：按授权终端 grant.code 取子通道列表）
  var getSubChannels = function (channelId) {
    if (!channelId) return null;
    var found = auths.filter(function (a) { return String(a.id) === String(channelId); });
    if (found.length === 0) return null;
    return SUB_CHANNELS[found[0].grant ? found[0].grant.code : ''] || null;
  };

  // 提交通道（对齐 v1 → message/push/chanenl/modify）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.messagePushChannelModify(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('提交信息成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['pushChannels'] });
      } else {
        toast((res.data && res.data.msg) || t('提交失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('提交失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({ state: true });
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.authorize_channel_id = data.authorize_channel ? data.authorize_channel.id : undefined;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var subChannels = getSubChannels(form.authorize_channel_id);

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('通道名称') },
    { key: 'authorize_channel', title: t('授权节点'), render: function (v, row) {
        return row.authorize_channel ? row.authorize_channel.name : '-';
      } },
    { key: 'created_time', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'state', title: t('可用'), render: function (v) {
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
        title={t("消息推送通道管理")}
        subTitle={t("配置消息统一推送通道")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("注册新通道")}
          </Button>
        }
      />

      {/* 提示 */}
      <div style={{ color: 'var(--text-tertiary, #737373)', fontSize: 11, marginBottom: 16 }}>
        {t("免费用户可配置两个消息推送通道，付费用户可配置多个消息推送通道")}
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
          placeholder={t("通道名称")}
          style={{ width: 200 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("快速搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={channels}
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

      {/* 注册/编辑通道 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("消息推送通道管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("推送通道名称")} placeholder={t("推送通道名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot
                label={t("授权终端")}
                placeholder={t("请选择授权终端")}
                selectedKey={form.authorize_channel_id ? String(form.authorize_channel_id) : null}
                isDisabled={!!editCurr.id && !editCurr.authorize_channel_id}
                onSelectionChange={function (s) { setField('authorize_channel_id', s === 'all' ? undefined : s); setField('sub_channel', undefined); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {auths.map(function (a) {
                    return <ListBox.Item key={a.id} id={String(a.id)}>{a.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("推送通道状态")}</span>
                <RadioGroup
                  value={form.state === undefined ? undefined : String(form.state)}
                  onValueChange={function (v) { setField('state', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("可用")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("禁用")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              {subChannels && subChannels.length > 0 && (
                <SelectRoot
                  label={t("推送通道")}
                  placeholder={t("请选择推送通道")}
                  selectedKey={form.sub_channel ? String(form.sub_channel) : null}
                  onSelectionChange={function (s) { setField('sub_channel', s === 'all' ? undefined : s); }}
                >
                  <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                  <SelectPopover><ListBox aria-label={t("选项")}>
                    {subChannels.map(function (c) {
                      return (
                        <ListBox.Item key={c.value} id={String(c.value)} textValue={t(c.label)}>
                          <div>
                            <strong style={{ fontSize: 13 }}>{'>'} {t(c.label)}</strong>
                            <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{t(c.desc)}</div>
                          </div>
                          <ListBox.ItemIndicator />
                        </ListBox.Item>
                      );
                    })}
                  </ListBox></SelectPopover>
                </SelectRoot>
              )}
              <Input label={t("默认推送帐户")} placeholder={t("默认推送帐户")} value={form.primary_sender_account || ''} onValueChange={function (v) { setField('primary_sender_account', v); }} />
              <Input label={t("加友二维码")} placeholder={t("加友二维码")} value={form.qrcode || ''} onValueChange={function (v) { setField('qrcode', v); }} />
              <TextArea label={t("通道说明")} placeholder={t("通道说明")} value={form.brief || ''} onValueChange={function (v) { setField('brief', v); }} rows={5} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入推送通道名称'), { variant: 'warning' }); return; }
                if (!form.authorize_channel_id) { toast(t('请选择授权终端'), { variant: 'warning' }); return; }
                if (!form.brief) { toast(t('请输入通道说明'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("立即提交")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
