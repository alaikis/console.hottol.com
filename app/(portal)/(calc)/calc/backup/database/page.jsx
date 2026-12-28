'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /calc/backup/database — 数据库备份（'use client' + React Query + HeroUI）
// 对齐 v1 Backup：备份任务列表 + 搜索 + 分页 + 新增/编辑备份任务
// API：biz/bigdata/database/db/backup/plan/list / modify / grant/authorize/list / biz/bigdata/database/db/list / scheduler/group
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, RadioGroup, Checkbox, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function DatabaseBackupPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [dbs, setDbs] = useState([]);

  // 授权终端（对齐 v1 availableAuthorizeSync → grant/authorize/list grant__systemGroup__code=database）
  var authsQuery = useQuery({
    queryKey: ['backupAuths'],
    queryFn: function () {
      return apis.getAuths({ pageNumber: 1, pageSize: 2000, state: true, 'grant__systemGroup__code': 'database' });
    },
  });
  var auths = (authsQuery.data && authsQuery.data.data && authsQuery.data.data.data) || [];

  // 任务分组（对齐 v1 schedulerGroupSync → scheduler/group state=true）
  var groupsQuery = useQuery({
    queryKey: ['schedulerGroupsEnabled'],
    queryFn: function () {
      return apis.schedulerGroups({ pageNumber: 1, pageSize: 2000, state: true });
    },
  });
  var groups = (groupsQuery.data && groupsQuery.data.data && groupsQuery.data.data.data) || [];

  // 数据库列表（依赖授权终端）
  var dbQuery = useQuery({
    queryKey: ['backupDbs', form.authorize_channel_id],
    queryFn: function () {
      return apis.getTargetGrantDatabaseList(form.authorize_channel_id);
    },
    enabled: !!form.authorize_channel_id,
  });
  var availableDbs = (dbQuery.data && dbQuery.data.data) || [];

  // 备份任务列表（对齐 v1 tableDataSync → /biz/bigdata/database/db/backup/plan/list）
  var listQuery = useQuery({
    queryKey: ['backupPlans', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.backupTaskList(para);
    },
  });
  var plans = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交备份任务（对齐 v1 → /biz/bigdata/database/db/backup/plan/modify）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      if (Array.isArray(para.db_list)) para.db_list = para.db_list.join(',');
      return apis.handleDbBackupPlan(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('提交信息成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['backupPlans'] });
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
    setForm({ state: true, db_list: [], scheduler_formula: '01 30 3 * *' });
    setDbs([]);
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.db_list = data.db_list ? String(data.db_list).split(',') : [];
    data.scheduler_group_id = row.scheduler ? row.scheduler.id : undefined;
    data.authorize_channel_id = row.authorize_channel ? row.authorize_channel.id : undefined;
    data.scheduler_formula = row.scheduler ? row.scheduler.scheduler_standard : undefined;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('通道名称') },
    { key: 'authorize_channel', title: t('授权节点'), render: function (v, row) {
        return row.authorize_channel ? row.authorize_channel.name : '-';
      } },
    { key: 'created_time', title: t('创建时间'), render: function (v) {
        if (!v) return '-';
        var dd = new Date(v);
        return dd.toLocaleDateString() + ' ' + dd.toLocaleTimeString();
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
        title={t("数据库备份")}
        subTitle={t("数据库定时备份系统")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {t("新增备份")}
          </Button>
        }
      />

      {/* 提示 */}
      <div style={{ color: 'var(--text-tertiary, #737373)', fontSize: 11, marginBottom: 16 }}>
        {t("系统按日均备份次数以及存储量计费，20次，1GB免费")}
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
          style={{ width: 220 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("快速搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={plans}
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

      {/* 新增/编辑备份任务 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{t("数据库备份任务管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label={t("备份任务名称")}
                placeholder={t("备份任务名称")}
                value={form.name || ''}
                onValueChange={function (v) { setField('name', v); }}
              />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("备份通道状态")}</span>
                <RadioGroup
                  value={form.state === undefined ? undefined : String(form.state)}
                  onValueChange={function (v) { setField('state', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("可用")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{t("禁用")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <SelectRoot
                label={t("授权终端")}
                placeholder={t("请选择授权终端")}
                selectedKey={form.authorize_channel_id ? String(form.authorize_channel_id) : null}
                isDisabled={!!editCurr.id}
                onSelectionChange={function (s) { setField('authorize_channel_id', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {auths.map(function (a) {
                    return <ListBox.Item key={a.id} id={String(a.id)}>{a.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              {availableDbs.length > 0 && (
                <div>
                  <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{t("备份数据库列表")}</span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {availableDbs.map(function (db) {
                      var checked = Array.isArray(form.db_list) ? form.db_list.indexOf(db) !== -1 : false;
                      return (
                        <Checkbox
                          key={db}
                          isSelected={checked}
                          onValueChange={function (sel) {
                            setForm(function (f) {
                              var list = Array.isArray(f.db_list) ? f.db_list.slice() : [];
                              if (sel) { if (list.indexOf(db) === -1) list.push(db); }
                              else { list.splice(list.indexOf(db), 1); }
                              return Object.assign({}, f, { db_list: list });
                            });
                          }}
                        >
                          {db}
                        </Checkbox>
                      );
                    })}
                  </div>
                </div>
              )}
              <SelectRoot
                label={t("适用规则分组")}
                placeholder={t("请选择适用规则分组")}
                selectedKey={form.scheduler_group_id ? String(form.scheduler_group_id) : null}
                isDisabled={!!editCurr.id}
                onSelectionChange={function (s) { setField('scheduler_group_id', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={t("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={t("选项")}>
                  {groups.map(function (g) {
                    return <ListBox.Item key={g.id} id={String(g.id)}>{g.title}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <Input
                label={t("计划规则")}
                placeholder={t("如每3小时：25 32 */3 * *，默认每日3点备份")}
                description={t("如每3小时：25 32 */3 * *，默认每日3点备份")}
                value={form.scheduler_formula || ''}
                onValueChange={function (v) { setField('scheduler_formula', v); }}
                isDisabled={!!editCurr.id}
              />
              <TextArea
                label={t("通道说明")}
                placeholder={t("通道说明")}
                value={form.brief || ''}
                onValueChange={function (v) { setField('brief', v); }}
                rows={6}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{t("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast(t('请输入备份任务名称'), { variant: 'warning' }); return; }
                if (!form.authorize_channel_id) { toast(t('请选择授权终端'), { variant: 'warning' }); return; }
                if (!form.scheduler_group_id) { toast(t('请选择适用规则分组'), { variant: 'warning' }); return; }
                if (!form.scheduler_formula) { toast(t('请输入计划规则'), { variant: 'warning' }); return; }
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
