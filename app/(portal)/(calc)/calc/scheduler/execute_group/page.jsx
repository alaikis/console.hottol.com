'use client';

// /calc/scheduler/execute_group — 执行组管理（'use client' + React Query + HeroUI）
// 对齐 v1 ExecuteGroup：执行组列表 + 搜索 + 分页 + 新增/编辑执行组
// API：scheduler/group / scheduler/schedulergroup / system/settings（协议类型）
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Radio, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, RadioGroup } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

export default function SchedulerExecuteGroupPage() {
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});

  // 计划任务协议（对齐 v1 settingSync → system/settings service=Scheduler）
  var settingsQuery = useQuery({
    queryKey: ['schedulerSettings'],
    queryFn: function () {
      return apis.systemSettings({ service: 'Scheduler', pageNumber: 1, pageSize: 2000 });
    },
  });
  var settings = (settingsQuery.data && settingsQuery.data.data && settingsQuery.data.data.data) || [];

  // 执行组列表（对齐 v1 tableDataSync → scheduler/group）
  var listQuery = useQuery({
    queryKey: ['schedulerGroups', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.schedulerGroups(para);
    },
  });
  var groupList = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 提交执行组（对齐 v1 → scheduler/schedulergroup）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.schedulerExecuteGroupAdmin(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.code === 200) {
        toast('提交信息成功', { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['schedulerGroups'] });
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
    setForm({ state: true, address_type: 0 });
    setEditShow(true);
  };

  var onEdit = function (row) {
    var data = JSON.parse(JSON.stringify(row));
    data.type_id = data.type ? data.type.id : undefined;
    setEditCurr(data);
    setForm(data);
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'app_name', title: '应用名称', render: function (v) {
        return <span style={{ fontSize: 15, color: 'var(--primary, #1a1a1a)', fontWeight: 600 }}>{v}</span>;
      } },
    { key: 'title', title: '应用标题' },
    { key: 'type', title: '协议类型', render: function (v, row) { return row.type ? row.type.code : '-' } },
    { key: 'address_list', title: '客户端', render: function (v) { return v ? v : '待配置' } },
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
        title="执行组管理"
        subTitle="执行组管理的配置与管理"
        actions={
          <Button size="sm" variant="solid" onPress={onNew}>
            新增执行组
          </Button>
        }
      />

      {/* 提示 */}
      <div style={{ color: 'var(--danger, #ef4444)', fontSize: 11, marginBottom: 16 }}>
        免费用户可创建一个执行组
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
          placeholder="执行组名称"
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
          dataSource={groupList}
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

      {/* 新增/编辑执行组 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>定时任务执行组管理</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label="分组名称"
                placeholder="分组名称"
                description="限制以小写字母开头，由小写字母、数字和中划线组成"
                value={form.app_name || ''}
                onValueChange={function (v) { setField('app_name', v); }}
                isDisabled={!!editCurr.id}
              />
              <Input label="分组标题" placeholder="分组标题" value={form.title || ''} onValueChange={function (v) { setField('title', v); }} />
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>执行组状态</span>
                <RadioGroup
                  value={form.state === undefined ? undefined : String(form.state)}
                  onValueChange={function (v) { setField('state', v === 'true'); }}
                >
                  <Radio value="true"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>可用</Radio.Content></Radio>
                  <Radio value="false"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>禁用</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>执行协议</span>
                <RadioGroup
                  value={form.type_id ? String(form.type_id) : undefined}
                  onValueChange={function (v) { setField('type_id', parseInt(v, 10)); }}
                >
                  {settings.map(function (s) {
                    return <Radio key={s.id} value={String(s.id)}><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>{s.code}</Radio.Content></Radio>;
                  })}
                </RadioGroup>
              </div>
              <div>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 6 }}>注册类型</span>
                <RadioGroup
                  value={form.address_type === undefined ? undefined : String(form.address_type)}
                  onValueChange={function (v) { setField('address_type', parseInt(v, 10)); }}
                >
                  <Radio value="0"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>自动注册</Radio.Content></Radio>
                  <Radio value="1"><Radio.Content><Radio.Control><Radio.Indicator /></Radio.Control>手动配置</Radio.Content></Radio>
                </RadioGroup>
              </div>
              <TextArea
                label="执行器地址列表"
                placeholder="执行器地址列表"
                description="地址样式：http://ip:8999，多个执行器使用英文逗号相隔"
                value={form.address_list || ''}
                onValueChange={function (v) { setField('address_list', v); }}
                rows={4}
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
                if (!form.app_name) { toast('请输入分组名称', { variant: 'warning' }); return; }
                if (!form.title) { toast('请输入分组标题', { variant: 'warning' }); return; }
                if (form.type_id === undefined || form.type_id === null) { toast('请选择执行协议', { variant: 'warning' }); return; }
                if (!form.address_list) { toast('请输入执行器地址列表', { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              立即提交
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
