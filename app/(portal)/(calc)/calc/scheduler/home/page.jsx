'use client';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';

// /calc/scheduler/home — 计划任务管理（'use client' + React Query + HeroUI）
// 对齐 v1 Job：任务列表 + 搜索 + 分页 + 新增/编辑任务 + GLUE 编辑 + 手动运行 + 日志查看
// API：scheduler/joblist / scheduler/jobadmin / scheduler/group / scheduler/manualexec / scheduler/logs / scheduler/logdetails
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

const GLUE_TYPES = [
  { value: 'BEAN', label: 'BEAN' },
  { value: 'GLUE_GROOVY', label: 'GLUE(Java)' },
  { value: 'GLUE_SHELL', label: 'GLUE(Shell)' },
  { value: 'GLUE_PYTHON', label: 'GLUE(Python)' },
  { value: 'GLUE_PHP', label: 'GLUE(PHP)' },
  { value: 'GLUE_NODEJS', label: 'GLUE(Nodejs)' },
  { value: 'GLUE_POWERSHELL', label: 'GLUE(PowerShell)' },
];
const MISFIRE_STRATEGIES = [
  { value: 'DO_NOTHING', label: '忽略' },
  { value: 'FIRE_ONCE_NOW', label: '立即执行一次' },
];
const BLOCK_STRATEGIES = [
  { value: 'SERIAL_EXECUTION', label: '单机串行' },
  { value: 'DISCARD_LATER', label: '丢弃后续调度' },
  { value: 'COVER_EARLY', label: '覆盖之前调度' },
];
const ROUTE_STRATEGIES = [
  { value: 'FIRST', label: '第一个' },
  { value: 'LAST', label: '最后一个' },
  { value: 'ROUND', label: '轮询' },
  { value: 'RANDOM', label: '随机' },
  { value: 'CONSISTENT_HASH', label: '一致性HASH' },
  { value: 'LEAST_FREQUENTLY_USED', label: '最不经常使用' },
  { value: 'LEAST_RECENTLY_USED', label: '最近最久未使用' },
  { value: 'FAILOVER', label: '故障转移' },
  { value: 'BUSYOVER', label: '忙碌转移' },
  { value: 'SHARDING_BROADCAST', label: '分片广播' },
];
const MSG_TYPES = {
  0: '请求成功',
  1: '执行成功',
  2: '执行失败',
  3: '运行状态',
};

export default function SchedulerHomePage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [glueShow, setGlueShow] = useState(false);
  var [glueCurr, setGlueCurr] = useState({});
  var [glueForm, setGlueForm] = useState({});
  var [logShow, setLogShow] = useState(false);
  var [logJobId, setLogJobId] = useState(null);
  var [logDetailShow, setLogDetailShow] = useState(false);
  var [logDetailData, setLogDetailData] = useState(null);

  // 执行分组（对齐 v1 executeGroupSync → scheduler/group）
  var groupsQuery = useQuery({
    queryKey: ['schedulerGroupsAll'],
    queryFn: function () {
      return apis.schedulerGroups({ pageNumber: 1, pageSize: 2000 });
    },
  });
  var groups = (groupsQuery.data && groupsQuery.data.data && groupsQuery.data.data.data) || [];

  // 任务列表（对齐 v1 tableDataSync → scheduler/joblist）
  var listQuery = useQuery({
    queryKey: ['schedulerJobs', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.schedulerJobList(para);
    },
  });
  var jobs = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 执行日志（对齐 v1 → scheduler/logs）
  var logsQuery = useQuery({
    queryKey: ['schedulerJobLogs', logJobId],
    queryFn: function () {
      return apis.schedulerExecutorJobLogs(logJobId);
    },
    enabled: logJobId !== null,
  });
  var logsRaw = logsQuery.data && logsQuery.data.data;
  var logs = Array.isArray(logsRaw)
    ? logsRaw
    : (logsRaw && Array.isArray(logsRaw.data)
      ? logsRaw.data
      : (logsRaw && logsRaw.data && Array.isArray(logsRaw.data.data) ? logsRaw.data.data : []));

  // 提交任务（对齐 v1 → scheduler/jobadmin）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) {
        para.id = editCurr.id;
        para.glue_source = editCurr.glue_source;
        para.glue_remark = editCurr.glue_remark;
      }
      return apis.schedulerJobAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(i18nText('提交信息成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['schedulerJobs'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || i18nText('提交失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('提交失败'), { variant: 'error' });
    },
  });

  // GLUE 编辑（对齐 v1 → scheduler/jobadmin）
  var glueMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload, { id: glueCurr.id });
      return apis.schedulerJobAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast(i18nText('GLUE 提交成功'), { variant: 'success' });
        setGlueShow(false);
        setGlueCurr({});
        setGlueForm({});
        queryClient.invalidateQueries({ queryKey: ['schedulerJobs'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || i18nText('提交失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('提交失败'), { variant: 'error' });
    },
  });

  // 手动运行（对齐 v1 → scheduler/manualexec）
  var triggerMutation = useMutation({
    mutationFn: function (jobId) {
      return apis.manuelTrigger(jobId);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast((res.data.data.data || i18nText('手动运行已触发')), { variant: 'success' });
      } else {
        toast((res.data && res.data.data && res.data.data.data) || (res.data && res.data.msg) || i18nText('触发失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('触发失败'), { variant: 'error' });
      confirm.close();
    },
  });

  // 日志详情（对齐 v1 → scheduler/logdetails）
  var logDetailMutation = useMutation({
    mutationFn: function (vars) {
      return apis.schedulerExecutorJobLogDetails(vars.jobId, vars.logId);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200 && res.data.data.data && res.data.data.data.code === 200) {
        setLogDetailData(res.data.data.data.content);
        setLogDetailShow(true);
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.data && res.data.data.data && res.data.data.data.msg) || i18nText('获取日志失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('获取日志失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({ trigger_status: true, scheduler_type: 'CRON', glue_type: 'BEAN', misfire_strategy: 'DO_NOTHING', executor_block_strategy: 'SERIAL_EXECUTION', executor_route_strategy: 'FIRST' });
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.group = data.group ? data.group.id : undefined;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var onGlue = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.group = data.group ? data.group.id : undefined;
    setGlueCurr(data);
    setGlueForm({ glue_source: data.glue_source || '', glue_remark: data.glue_remark || '' });
    setGlueShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'group', title: i18nText('执行组'), render: function (v, row) { return row.group ? row.group.app_name : '-' } },
    { key: 'name', title: i18nText('任务名称') },
    { key: 'alarm_email', title: i18nText('通知邮箱') },
    { key: 'author', title: i18nText('负责人') },
    { key: 'created_at', title: i18nText('创建时间'), render: function (v) {
        if (!v) return '-';
        var dd = new Date(v);
        return dd.toLocaleDateString() + ' ' + dd.toLocaleTimeString();
      } },
    { key: 'trigger_status', title: i18nText('可用'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? i18nText('是') : i18nText('否')}</span>;
      } },
    { key: 'actions', title: i18nText('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{i18nText("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () { onGlue(row); }}>{i18nText("GLUE编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              confirm.open({
                open: true,
                title: i18nText('手动运行'),
                content: i18nText('确认手动运行该任务？'),
                danger: false,
                onOk: function () { triggerMutation.mutate(row.id); },
                onCancel: confirm.close,
                loading: triggerMutation.isPending,
              });
            }}>{i18nText("手动运行")}</Button>
            <Button size="sm" variant="light" onPress={function () {
              setLogJobId(row.id);
              setLogShow(true);
            }}>{i18nText("日志查看")}</Button>
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={i18nText("计划任务管理")}
        subTitle={i18nText("计划任务的配置，管理，手动触发")}
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            {i18nText("新增计划任务")}
          </Button>
        }
      />

      {/* 提示 */}
      <div style={{ color: 'var(--text-tertiary, #737373)', fontSize: 11, marginBottom: 16 }}>
        {i18nText("免费用户可注册两个执行终端，每天总运行CU为500")}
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
          placeholder={i18nText("任务名称")}
          style={{ width: 220 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{i18nText("快速搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || i18nText('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={jobs}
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

      {/* 新增/编辑任务 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{i18nText("计划任务管理")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Input label={i18nText("执行任务名称")} placeholder={i18nText("执行任务名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <SelectRoot
                label={i18nText("执行组")}
                placeholder={i18nText("先选择你要配置的执行组")}
                selectedKey={form.group ? String(form.group) : null}
                onSelectionChange={function (s) { setField('group', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={i18nText("请选择")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={i18nText("选项")}>
                  {groups.map(function (g) {
                    return <ListBox.Item key={g.id} id={String(g.id)}>{g.app_name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("执行任务状态")}</span>
                <RadioGroup
                  value={form.trigger_status === undefined ? undefined : String(form.trigger_status)}
                  onValueChange={function (v) { setField('trigger_status', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("可用")}</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("禁用")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <TextArea label={i18nText("任务备注")} placeholder={i18nText("任务备注")} value={form.remark || ''} onValueChange={function (v) { setField('remark', v); }} rows={4} />
              <Input label={i18nText("任务负责人")} placeholder={i18nText("任务负责人")} value={form.author || ''} onValueChange={function (v) { setField('author', v); }} />
              <Input label={i18nText("通知邮箱")} placeholder={i18nText("通知邮箱")} value={form.alarm_email || ''} onValueChange={function (v) { setField('alarm_email', v); }} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("调度类型")}</span>
                <RadioGroup
                  value={form.scheduler_type || undefined}
                  onValueChange={function (v) { setField('scheduler_type', v); }}
                >
                  <Radio value="CRON"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>CRON</Radio.Content></Radio>
                  <Radio value="FIX_RATE"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText("固定速度")}</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <Input
                label={i18nText("调度标准")}
                placeholder={i18nText("调度标准")}
                description={i18nText("若固定速度则填入周期（秒），若 cron 则填入 cron 公式")}
                value={form.scheduler_standard || ''}
                onValueChange={function (v) { setField('scheduler_standard', v); }}
              />
              <Input label={i18nText("执行器任务 handler")} description={i18nText("在运行模式为 BEAN 时填写")} value={form.executor_handler || ''} onValueChange={function (v) { setField('executor_handler', v); }} />
              <TextArea label={i18nText("任务参数")} placeholder={i18nText("任务参数")} value={form.executor_param || ''} onValueChange={function (v) { setField('executor_param', v); }} rows={4} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("运行模式")}</span>
                <RadioGroup value={form.glue_type || undefined} onValueChange={function (v) { setField('glue_type', v); }}>
                  {GLUE_TYPES.map(function (t) {
                    return <Radio key={t.value} value={t.value}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText(t.label)}</Radio.Content></Radio>;
                  })}
                </RadioGroup>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("过期策略")}</span>
                <RadioGroup value={form.misfire_strategy || undefined} onValueChange={function (v) { setField('misfire_strategy', v); }}>
                  {MISFIRE_STRATEGIES.map(function (t) {
                    return <Radio key={t.value} value={t.value}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText(t.label)}</Radio.Content></Radio>;
                  })}
                </RadioGroup>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("阻塞处理策略")}</span>
                <RadioGroup value={form.executor_block_strategy || undefined} onValueChange={function (v) { setField('executor_block_strategy', v); }}>
                  {BLOCK_STRATEGIES.map(function (t) {
                    return <Radio key={t.value} value={t.value}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText(t.label)}</Radio.Content></Radio>;
                  })}
                </RadioGroup>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>{i18nText("调度路由策略")}</span>
                <RadioGroup value={form.executor_route_strategy || undefined} onValueChange={function (v) { setField('executor_route_strategy', v); }}>
                  {ROUTE_STRATEGIES.map(function (t) {
                    return <Radio key={t.value} value={t.value}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{i18nText(t.label)}</Radio.Content></Radio>;
                  })}
                </RadioGroup>
              </div>
              <Input
                label={i18nText("任务超时时间")}
                placeholder={i18nText("任务超时时间（秒），大于0生效")}
                value={form.executor_timeout ? String(form.executor_timeout) : ''}
                onValueChange={function (v) { setField('executor_timeout', v === '' ? undefined : parseInt(v, 10)); }}
              />
              <Input
                label={i18nText("失败重试次数")}
                placeholder={i18nText("失败重试次数，大于0生效")}
                value={form.executor_fail_retry_count ? String(form.executor_fail_retry_count) : ''}
                onValueChange={function (v) { setField('executor_fail_retry_count', v === '' ? undefined : parseInt(v, 10)); }}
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
                if (!form.name) { toast(i18nText('请输入执行任务名称'), { variant: 'warning' }); return; }
                if (!form.group) { toast(i18nText('请选择执行组'), { variant: 'warning' }); return; }
                if (!form.scheduler_standard) { toast(i18nText('请输入调度标准'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {i18nText("立即提交")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* GLUE 编辑 Modal */}
      <ModalRoot isOpen={glueShow} onClose={function () { setGlueShow(false); }}>
        <ModalContainer>
          <ModalHeader>{i18nText("GLUE 脚本编辑")}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <TextArea
                label={i18nText("执行脚本")}
                placeholder={i18nText("执行脚本")}
                value={glueForm.glue_source || ''}
                onValueChange={function (v) { setGlueForm(function (f) { return Object.assign({}, f, { glue_source: v }); }); }}
                rows={10}
              />
              <TextArea
                label={i18nText("修改备注")}
                placeholder={i18nText("修改备注")}
                value={glueForm.glue_remark || ''}
                onValueChange={function (v) { setGlueForm(function (f) { return Object.assign({}, f, { glue_remark: v }); }); }}
                rows={3}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setGlueShow(false); }}>{i18nText("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={glueMutation.isPending}
              onPress={function () {
                if (!glueForm.glue_source) { toast(i18nText('请输入执行脚本'), { variant: 'warning' }); return; }
                glueMutation.mutate(glueForm);
              }}
            >
              {i18nText("立即提交")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 执行日志 Modal */}
      <ModalRoot isOpen={logShow} onClose={function () { setLogShow(false); setLogJobId(null); }} size="lg">
        <ModalContainer>
          <ModalHeader>{i18nText("执行日志")}</ModalHeader>
          <ModalBody>
            {logsQuery.isLoading ? (
              <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="md" /></div>
            ) : (
              <div>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border, #e8e8e8)' }}>
                      <th style={{ padding: 8, textAlign: 'left', fontWeight: 600 }}>ID</th>
                      <th style={{ padding: 8, textAlign: 'left', fontWeight: 600 }}>{i18nText("类型")}</th>
                      <th style={{ padding: 8, textAlign: 'left', fontWeight: 600 }}>{i18nText("消息")}</th>
                      <th style={{ padding: 8, textAlign: 'left', fontWeight: 600 }}>{i18nText("创建时间")}</th>
                      <th style={{ padding: 8, textAlign: 'left', fontWeight: 600 }}>{i18nText("操作")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map(function (log) {
                      return (
                        <tr key={log.id} style={{ borderBottom: '1px solid var(--border, #e8e8e8)' }}>
                          <td style={{ padding: 8 }}>{log.id}</td>
                          <td style={{ padding: 8 }}>{i18nText(MSG_TYPES[String(log.alarmStatus)] || log.alarmStatus || '-')}</td>
                          <td style={{ padding: 8 }}>
                            <div>{log.handleMsg || '-'}</div>
                            <small style={{ color: 'var(--text-tertiary)' }}>{log.executorAddress || ''}</small>
                          </td>
                          <td style={{ padding: 8 }}>{log.handleTime || '-'}</td>
                          <td style={{ padding: 8 }}>
                            <Button size="sm" variant="light" onPress={function () {
                              logDetailMutation.mutate({ jobId: logJobId, logId: log.id });
                            }}>
                              {i18nText("执行日志")}
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setLogShow(false); setLogJobId(null); }}>{i18nText("关闭")}</Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 日志详情右侧栏 */}
      {logDetailShow && logDetailData && (
        <div
          style={{
            position: 'fixed', top: 0, right: 0, bottom: 0, width: '60vw', maxWidth: 900,
            background: 'var(--bg, #fff)', borderLeft: '1px solid var(--border, #e8e8e8)',
            boxShadow: 'var(--shadow-lg, 0 10px 40px rgba(0,0,0,0.12))', zIndex: 1000,
            display: 'flex', flexDirection: 'column',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--space-md, 16px)', borderBottom: '1px solid var(--border, #e8e8e8)' }}>
            <strong>{i18nText("详细执行日志")}</strong>
            <Button size="sm" variant="light" onPress={function () { setLogDetailShow(false); setLogDetailData(null); }}>{i18nText("关闭")}</Button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-lg, 24px)' }}>
            <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', fontSize: 12, fontFamily: 'var(--font-mono, monospace)' }}>
              {typeof logDetailData === 'string' ? logDetailData : (logDetailData.logContent || JSON.stringify(logDetailData, null, 2))}
            </pre>
          </div>
        </div>
      )}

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
