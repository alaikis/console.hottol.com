'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /network/inp/client — 网络终端管理（'use client' + React Query + HeroUI）
// 对齐 v1 Client：终端列表 + 搜索 + 分页 + 注册/编辑终端（运行命令展示）
// API：inp/clientlist / inp/clientadmin / system/settings（INP 节点）/ inp/cnamesuffix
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

export default function InpClientPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // INP 节点（对齐 v1 settingSync → system/settings service=INP）
  var settingsQuery = useQuery({
    queryKey: ['inpSettings'],
    queryFn: function () {
      return apis.systemSettings({ service: 'INP', pageNumber: 1, pageSize: 2000 });
    },
  });
  var settings = (settingsQuery.data && settingsQuery.data.data && settingsQuery.data.data.data) || [];

  // CNAME 后缀
  var cnameQuery = useQuery({
    queryKey: ['inpCnameSuffix'],
    queryFn: function () {
      return apis.inpCnameSuffix({});
    },
  });
  var cnameSuffix = (cnameQuery.data && cnameQuery.data.data && cnameQuery.data.data.value) || CNAME_FALLBACK;

  // 终端列表（对齐 v1 → inp/clientlist）
  var listQuery = useQuery({
    queryKey: ['inpClients', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.inpClientList(para);
    },
  });
  var clients = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交终端（对齐 v1 → inp/clientadmin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.inpClientAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(t('提交信息成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['inpClients'] });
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
    setForm({ state: true });
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.endpoint = data.endpoint ? data.endpoint.id : undefined;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'endpoint', title: t('网络节点'), render: function (v, row) { return row.endpoint ? row.endpoint.code : '-' } },
    { key: 'remark', title: t('客户端名称') },
    { key: 'run', title: t('运行命令'), render: function (v, row) {
        return (
          <div style={{ fontSize: 12 }}>
            <div style={{ color: 'var(--text-tertiary, #737373)', marginBottom: 4 }}>{t("linux（在 windows 下将 npc 替换为 npc.exe）")}</div>
            <pre style={{
              padding: 8, background: 'var(--bg-tertiary, #f2f2f2)', borderRadius: 4,
              margin: 0, fontSize: 11, fontFamily: 'var(--font-mono, monospace)',
              overflowX: 'auto',
            }}>
              {'./npc install -server=' + (row.endpoint ? row.endpoint.code : '') + cnameSuffix + ':8024 -vkey=' + (row.vkey || '') + ' -type=tcp'}
            </pre>
            <div style={{ fontSize: 12, marginTop: 4 }}>
              <strong>{t("启动：")}</strong>npc start　　<strong>{t("停止：")}</strong>npc stop
            </div>
          </div>
        );
      } },
    { key: 'compress', title: t('是否压缩'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'crypt', title: t('数据加密'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'state', title: t('可用'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--danger, #ef4444)' }}>{v ? t('是') : t('否')}</span>;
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
        title={t("网络终端管理")}
        subTitle={t("申请网络终端并绑定服务")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("注册客户端")}
          </Button>
        }
      />

      {/* 提示 */}
      <div style={{ color: 'var(--text-tertiary, #737373)', fontSize: 11, marginBottom: 16 }}>
        {t("免费用户可注册两个执行终端，每天总运行CU为500")}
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
          placeholder={t("执行客户端名称")}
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

      {/* 注册/编辑终端 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("客户端管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("客户端名称")} placeholder={t("客户端名称")} value={form.remark || ''} onValueChange={function (v) { setField('remark', v); }} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("客户端状态")}</span>
                <RadioGroup
                  value={form.state === undefined ? undefined : String(form.state)}
                  onValueChange={function (v) { setField('state', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("可用")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("禁用")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <SelectRoot
                label={t("网络节点")}
                placeholder={t("先选择你要配置的网络节点")}
                selectedKey={form.endpoint ? String(form.endpoint) : null}
                onSelectionChange={function (s) { setField('endpoint', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {settings.map(function (s) {
                    return <ListBox.Item key={s.id} id={String(s.id)}>{s.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <Input label={t("认证用户名")} placeholder={t("认证用户名")} description={t("留空则表示不受限制，仅限 Socks5、Web、HTTP 转发代理")} value={form.u || ''} onValueChange={function (v) { setField('u', v); }} />
              <Input label={t("认证密码")} placeholder={t("认证密码")} description={t("留空则表示不受限制，仅限 Socks5、Web、HTTP 转发代理")} value={form.p || ''} onValueChange={function (v) { setField('p', v); }} />
              <Input label={t("客户端验证密钥")} placeholder={t("客户端验证密钥")} value={form.vkey || ''} onValueChange={function (v) { setField('vkey', v); }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.remark) { toast(t('请输入客户端名称'), { variant: 'warning' }); return; }
                if (!form.endpoint) { toast(t('请选择网络节点'), { variant: 'warning' }); return; }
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
