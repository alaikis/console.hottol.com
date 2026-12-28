'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /network/inp/domain — 穿透域名管理（'use client' + React Query + HeroUI）
// 对齐 v1 Domains：域名列表 + 搜索 + 分页 + 绑定/编辑域名（CNAME 后缀联动）
// API：inp/domainlist / inp/domainadmin / inp/clientlist / inp/cnamesuffix
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

const CNAME_FALLBACK = '.lrp.1986881.xyz';

export default function InpDomainPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 客户端下拉（对齐 v1 clientSync → inp/clientlist）
  var clientsQuery = useQuery({
    queryKey: ['inpClients'],
    queryFn: function () {
      return apis.inpClientList({ pageNumber: 1, pageSize: 2000 });
    },
  });
  var clients = (clientsQuery.data && clientsQuery.data.data && clientsQuery.data.data.data) || [];

  // CNAME 后缀（对齐 v1 cnameSuffixSync → inp/cnamesuffix，空时降级 fallback）
  var cnameQuery = useQuery({
    queryKey: ['inpCnameSuffix'],
    queryFn: function () {
      return apis.inpCnameSuffix({});
    },
  });
  var cnameSuffix = (cnameQuery.data && cnameQuery.data.data && cnameQuery.data.data.value) || CNAME_FALLBACK;

  // 域名列表（对齐 v1 tableDataSync → inp/domainlist）
  var listQuery = useQuery({
    queryKey: ['inpDomains', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.inpDomainList(para);
    },
  });
  var domains = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交域名（对齐 v1 → inp/domainadmin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.inpDomainAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(t('提交信息成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['inpDomains'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || t('提交失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('提交失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({ state: true, scheme: 'all' });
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
    { key: 'remark', title: t('备注'), render: function (v) {
        return <span style={{ fontSize: 14, color: 'var(--primary, #1a1a1a)' }}>{v || '-'}</span>;
      } },
    { key: 'endpoint', title: t('节点'), render: function (v, row) { return row.client && row.client.endpoint ? row.client.endpoint.code : '-' } },
    { key: 'client', title: t('客户端'), render: function (v, row) { return row.client ? row.client.remark : '-' } },
    { key: 'host', title: t('域名') },
    { key: 'cname', title: 'CNAME', render: function (v, row) {
        return row.client && row.client.endpoint ? row.client.endpoint.code + cnameSuffix : '-';
      } },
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
        title={t("穿透域名管理")}
        subTitle={t("穿透域名管理")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("绑定域名")}
          </Button>
        }
      />

      {/* 提示 */}
      <div style={{ color: 'var(--text-tertiary, #737373)', fontSize: 11, marginBottom: 16 }}>
        {t("免费用户可绑定五个域名")}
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
          placeholder={t("备注说明")}
          style={{ width: 180 }}
          value={keyword.remark__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { remark__contains: v }); }); }}
        />
        <Input
          placeholder={t("域名")}
          style={{ width: 180 }}
          value={keyword.host || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { host: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("快速搜索")}</Button>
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

      {/* 绑定/编辑域名 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("穿透域名管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("域名备注")} placeholder={t("域名备注")} value={form.remark || ''} onValueChange={function (v) { setField('remark', v); }} />
              <SelectRoot
                label={t("绑定客户端")}
                placeholder={t("绑定客户端")}
                selectedKey={form.client ? String(form.client) : null}
                onSelectionChange={function (s) { setField('client', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {clients.map(function (c) {
                    return <ListBox.Item key={c.id} id={String(c.id)}>{c.remark}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("解析状态")}</span>
                <RadioGroup
                  value={form.state === undefined ? undefined : String(form.state)}
                  onValueChange={function (v) { setField('state', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("可用")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("禁用")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <Input label={t("绑定域名")} placeholder={t("绑定域名")} value={form.host || ''} onValueChange={function (v) { setField('host', v); }} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("可用协议")}</span>
                <RadioGroup value={form.scheme || undefined} onValueChange={function (v) { setField('scheme', v); }}>
                  <Radio value="all"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("所有 http / https")}</Radio.Content></Radio>
                  <Radio value="http"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>http</Radio.Content></Radio>
                  <Radio value="https"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>https</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <Input label={t("反向代理目录")} placeholder={t("反向代理目录")} description={t("url 路由，空则为不限制")} value={form.location || ''} onValueChange={function (v) { setField('location', v); }} />
              <Input label={t("内网访问地址")} placeholder={t("内网访问地址")} description={t("例如：192.168.1.11:8080，不包含协议")} value={form.target || ''} onValueChange={function (v) { setField('target', v); }} />
              <TextArea label={t("请求头")} placeholder={t("请求头")} description={t("一行一个")} value={form.header || ''} onValueChange={function (v) { setField('header', v); }} rows={4} />
              <Input label={t("请求主机")} placeholder={t("请求主机")} description={t("用于修改真实请求主机")} value={form.hostchange || ''} onValueChange={function (v) { setField('hostchange', v); }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.remark) { toast(t('请输入域名备注'), { variant: 'warning' }); return; }
                if (!form.client) { toast(t('请选择绑定客户端'), { variant: 'warning' }); return; }
                if (!form.host) { toast(t('请输入绑定域名'), { variant: 'warning' }); return; }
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
