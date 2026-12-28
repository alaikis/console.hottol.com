'use client';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';

// /network/inp/port — 端口转发服务（'use client' + React Query + HeroUI）
// 对齐 v1 PortsForwarding：转发规则列表 + 搜索 + 分页 + 新增/编辑转发
// API：inp/tunnellist / inp/tunneladmin / inp/clientlist / inp/cnamesuffix
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

const CNAME_FALLBACK = '.lrp.1986881.xyz';
const TUNNEL_TYPES = [
  { value: 'tcp', label: 'tcp' },
  { value: 'udp', label: 'udp' },
  { value: 'httpProx', label: 'httpProx' },
  { value: 'socks5', label: 'socks5' },
  { value: 'secret', label: 'secret' },
  { value: 'p2p', label: 'p2p' },
];

export default function InpPortPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 客户端下拉
  var clientsQuery = useQuery({
    queryKey: ['inpClients'],
    queryFn: function () {
      return apis.inpClientList({ pageNumber: 1, pageSize: 2000 });
    },
  });
  var clients = (clientsQuery.data && clientsQuery.data.data && clientsQuery.data.data.data) || [];

  // CNAME 后缀
  var cnameQuery = useQuery({
    queryKey: ['inpCnameSuffix'],
    queryFn: function () {
      return apis.inpCnameSuffix({});
    },
  });
  var cnameSuffix = (cnameQuery.data && cnameQuery.data.data && cnameQuery.data.data.value) || CNAME_FALLBACK;

  // 转发规则列表（对齐 v1 → inp/tunnellist）
  var listQuery = useQuery({
    queryKey: ['inpTunnels', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.inpTunnelList(para);
    },
  });
  var tunnels = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交转发（对齐 v1 → inp/tunneladmin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      if (para.port) para.port = parseInt(para.port, 10);
      return apis.inpTunnelAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(i18nText('提交信息成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['inpTunnels'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || i18nText('提交失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('提交失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({ state: true, type: 'tcp' });
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.client = data.client ? data.client.id : undefined;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'remark', title: i18nText('备注') },
    { key: 'client', title: i18nText('客户端'), render: function (v, row) {
        return row.client ? <span style={{ color: 'var(--primary, #1a1a1a)' }}>{row.client.remark} ({row.client.endpoint ? row.client.endpoint.code : ''})</span> : '-';
      } },
    { key: 'port', title: i18nText('转发协议'), render: function (v, row) { return row.type || '-' } },
    { key: 'target', title: i18nText('本地资源') },
    { key: 'port', title: i18nText('对外端口') },
    { key: 'address', title: i18nText('访问地址'), render: function (v, row) {
        return row.client && row.client.endpoint ? row.client.endpoint.code + cnameSuffix + ':' + row.port : '-';
      } },
    { key: 'state', title: i18nText('可用'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? i18nText('是') : i18nText('否')}</span>;
      } },
    { key: 'actions', title: i18nText('操作'), render: function (v, row) {
        return (
          <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>
            {i18nText("编辑")}
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={i18nText("端口转发服务")}
        subTitle={i18nText("端口转发服务")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {i18nText("新增端口转发")}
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
          placeholder={i18nText("转发备注")}
          style={{ width: 200 }}
          value={keyword.remark__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { remark__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{i18nText("快速搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || i18nText('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={tunnels}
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

      {/* 新增/编辑转发 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{i18nText("端口转发配置")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={i18nText("转发备注")} placeholder={i18nText("转发备注")} value={form.remark || ''} onValueChange={function (v) { setField('remark', v); }} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("隧道类型")}</span>
                <RadioGroup value={form.type || undefined} onValueChange={function (v) { setField('type', v); }}>
                  {TUNNEL_TYPES.map(function (t) {
                    return <Radio key={t.value} value={t.value}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t.label}</Radio.Content></Radio>;
                  })}
                </RadioGroup>
              </div>
              <SelectRoot
                label={i18nText("绑定客户端")}
                placeholder={i18nText("绑定客户端")}
                selectedKey={form.client ? String(form.client) : null}
                onSelectionChange={function (s) { setField('client', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={i18nText("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={i18nText("选项")}>
                  {clients.map(function (c) {
                    return <ListBox.Item key={c.id} id={String(c.id)}>{c.remark}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("规则可用")}</span>
                <RadioGroup
                  value={form.state === undefined ? undefined : String(form.state)}
                  onValueChange={function (v) { setField('state', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("可用")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("禁用")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <Input label={i18nText("本地端口")} placeholder={i18nText("例如：127.0.0.1:8080")} description={i18nText("例如：127.0.0.1:8080")} value={form.target || ''} onValueChange={function (v) { setField('target', v); }} />
              <Input
                label={i18nText("出口端口")}
                placeholder={i18nText("例如：8080（1000-99999）")}
                description={i18nText("例如：8080（1000-99999）")}
                value={form.port ? String(form.port) : ''}
                onValueChange={function (v) { setField('port', v === '' ? undefined : parseInt(v, 10)); }}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{i18nText("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.remark) { toast(i18nText('请输入转发备注'), { variant: 'warning' }); return; }
                if (!form.type) { toast(i18nText('请选择隧道类型'), { variant: 'warning' }); return; }
                if (!form.client) { toast(i18nText('请选择绑定客户端'), { variant: 'warning' }); return; }
                if (!form.target) { toast(i18nText('请输入本地端口'), { variant: 'warning' }); return; }
                if (!form.port) { toast(i18nText('请输入出口端口'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {i18nText("提交转发信息")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
