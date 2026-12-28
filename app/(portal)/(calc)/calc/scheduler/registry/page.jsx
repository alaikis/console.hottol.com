'use client';

// /calc/scheduler/registry — 执行客户端管理（'use client' + React Query + HeroUI）
// 对齐 v1 Registry：客户端列表 + 搜索 + 分页 + 注册/编辑客户端
// API：scheduler/registries / scheduler/executeregistry / scheduler/group
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Radio, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, RadioGroup, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function SchedulerRegistryPage() {
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 执行分组（对齐 v1 executeGroupSync → scheduler/group）
  var groupsQuery = useQuery({
    queryKey: ['schedulerGroupsAll'],
    queryFn: function () {
      return apis.schedulerGroups({ pageNumber: 1, pageSize: 2000 });
    },
  });
  var groups = (groupsQuery.data && groupsQuery.data.data && groupsQuery.data.data.data) || [];

  // 客户端列表
  var listQuery = useQuery({
    queryKey: ['schedulerRegistries', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.schedulerRegistryList(para);
    },
  });
  var registries = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交客户端（对齐 v1 → scheduler/executeregistry）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.schedulerExecuteRegistry(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast('提交信息成功', { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['schedulerRegistries'] });
      } else {
        toast((res.data && res.data.data && res.data.data.msg) || (res.data && res.data.msg) || '提交失败', { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || '提交失败', { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({ state: true });
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.group = data.group ? data.group.id : undefined;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: '执行器名称', render: function (v) {
        return <span style={{ fontSize: 15, color: 'var(--primary, #1a1a1a)', fontWeight: 600 }}>{v}</span>;
      } },
    { key: 'group', title: '绑定分组', render: function (v, row) { return row.group ? row.group.app_name : '-' } },
    { key: 'value', title: '执行地址' },
    { key: 'state', title: '可用', render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? '是' : '否'}</span>;
      } },
    { key: 'actions', title: '操作', render: function (v, row) {
        return (
          <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>
            编辑
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title="执行客户端管理"
        subTitle="挂载执行器到分发中心"
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            注册客户端
          </Button>
        }
      />

      {/* 提示 */}
      <div style={{ color: 'var(--text-tertiary, #737373)', fontSize: 11, marginBottom: 16 }}>
        免费用户可注册两个执行终端，每天总运行CU为500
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
          placeholder="执行客户端名称"
          style={{ width: 220 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>快速搜索</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || '加载失败'}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={registries}
          columns={columns}
          loading={listQuery.isFetching}
          pagination={false}
          pageSize={pageSize}
        />
      )}

      {total > pageSize && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, padding: '16px 0' }}>
          <Button size="sm" variant="flat" isDisabled={page <= 1} onPress={function () { setPage(function (p) { return p - 1; }) }}>上一页</Button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
            第 {page} 页 / 共 {Math.ceil(total / pageSize)} 页
          </span>
          <Button size="sm" variant="flat" isDisabled={page >= Math.ceil(total / pageSize)} onPress={function () { setPage(function (p) { return p + 1; }) }}>下一页</Button>
        </div>
      )}

      {/* 注册/编辑客户端 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>执行客户端注册</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label="执行客户端名称"
                placeholder="执行客户端名称"
                value={form.name || ''}
                onValueChange={function (v) { setField('name', v); }}
                isDisabled={!!editCurr.id}
              />
              <SelectRoot
                label="执行组"
                placeholder="先选择你要配置的执行组"
                selectedKey={form.group ? String(form.group) : null}
                onSelectionChange={function (s) { setField('group', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectPopover><ListBox aria-label="选项">
                  {groups.map(function (g) {
                    return <ListBox.Item key={g.id} id={String(g.id)}>{g.app_name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>执行客户端状态</span>
                <RadioGroup
                  value={form.state === undefined ? undefined : String(form.state)}
                  onValueChange={function (v) { setField('state', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>可用</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>禁用</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <Input
                label="执行器"
                placeholder="地址样式：http://ip:8999"
                description="地址样式：http://ip:8999"
                value={form.value || ''}
                onValueChange={function (v) { setField('value', v); }}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>取消</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (!form.name) { toast('请输入执行客户端名称', { variant: 'warning' }); return; }
                if (!form.group) { toast('请选择执行组', { variant: 'warning' }); return; }
                if (!form.value) { toast('请输入执行器地址', { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              提交工作流节点信息
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
