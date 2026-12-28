'use client';

// /case/workorder — 工单管理（'use client' + React Query + HeroUI）
// 对齐 v1 WorkOrder：工单列表 + 状态筛选 + 搜索 + 分页 + 新建工单 + 工单详情
// API：case/workorder/list / case/workorder/create / case/workorder/detail
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

var WORKORDER_STATUS = {
  pending: { label: '待处理' },
  processing: { label: '处理中' },
  resolved: { label: '已解决' },
  closed: { label: '已关闭' },
};

var WORKORDER_CATEGORY = [
  { value: 'technical', label: '技术问题' },
  { value: 'billing', label: '账单问题' },
  { value: 'account', label: '账户问题' },
  { value: 'feature', label: '功能建议' },
  { value: 'other', label: '其他' },
];

function categoryLabel(val) {
  var found = WORKORDER_CATEGORY.find(function (c) { return c.value === val; });
  return found ? found.label : val;
}

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

export default function CaseWorkOrderPage() {
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [filterStatus, setFilterStatus] = useState('all');
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(15);
  var [createShow, setCreateShow] = useState(false);
  var [createForm, setCreateForm] = useState({});
  var [detailShow, setDetailShow] = useState(false);
  var [detailId, setDetailId] = useState(null);

  // 工单列表（对齐 v1 getWorkOrders → case/workorder/list）
  var listQuery = useQuery({
    queryKey: ['workOrders', filterStatus, keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      if (filterStatus !== 'all') para.status = filterStatus;
      if (keyword.keyword) para.keyword = keyword.keyword;
      return apis.workOrderList(para);
    },
  });
  var workorders = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 工单详情（对齐 v1 loadOrderDetail → case/workorder/detail）
  var detailQuery = useQuery({
    queryKey: ['workOrderDetail', detailId],
    queryFn: function () {
      return apis.workOrderDetail(detailId);
    },
    enabled: detailId !== null,
  });
  var detailOrder = (detailQuery.data && detailQuery.data.data) || null;

  // 新建工单（对齐 v1 handleSubmit → case/workorder/create）
  var createMutation = useMutation({
    mutationFn: function (payload) {
      return apis.workOrderCreate(payload);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast('工单提交成功', { variant: 'success' });
        setCreateShow(false);
        setCreateForm({});
        queryClient.invalidateQueries({ queryKey: ['workOrders'] });
      } else {
        toast((res.data && res.data.msg) || '提交失败', { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || '提交失败，请稍后重试', { variant: 'error' });
    },
  });

  var setCreateField = function (key, value) {
    setCreateForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var openDetail = function (record) {
    setDetailId(record.id);
    setDetailShow(true);
  };

  var columns = [
    { key: 'id', title: '工单编号' },
    { key: 'title', title: '标题', render: function (v, row) {
        return (
          <span
            style={{ color: 'var(--primary, #1a1a1a)', cursor: 'pointer', fontWeight: 500 }}
            onClick={function () { openDetail(row); }}
          >
            {v}
          </span>
        );
      } },
    { key: 'category', title: '分类', render: function (v) {
        return <span style={{ color: 'var(--text-secondary, #525252)' }}>{categoryLabel(v)}</span>;
      } },
    { key: 'status', title: '状态', render: function (v) {
        var s = WORKORDER_STATUS[v];
        var color = v === 'resolved' ? 'var(--success, #16a34a)' : v === 'closed' ? 'var(--text-tertiary, #737373)' : 'var(--primary, #1a1a1a)';
        return <span style={{ color: color, fontWeight: 500 }}>{s ? s.label : v}</span>;
      } },
    { key: 'createdAt', title: '创建时间', render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: '操作', render: function (v, row) {
        return (
          <Button size="sm" variant="light" color="primary" onPress={function () { openDetail(row); }}>
            详情
          </Button>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title="工单管理"
        subTitle="提交和处理您的问题与请求"
        actions={
          <Button size="sm" variant="solid" onPress={function () { setCreateShow(true); }}>
            新建工单
          </Button>
        }
      />

      {/* 工具栏 */}
      <div
        style={{
          display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap', alignItems: 'center',
          padding: 'var(--space-md, 16px)', border: '1px solid var(--border, #e8e8e8)',
          borderRadius: 'var(--radius, 8px)', background: 'var(--bg-secondary, #fafafa)',
        }}
      >
        <SelectRoot
          placeholder="全部状态"
          style={{ width: 140 }}
          selectedKey={filterStatus}
          onSelectionChange={function (k) { setFilterStatus(k === 'all' ? 'all' : String(k)); setPage(1); }}
        >
          <SelectTrigger><SelectValue placeholder="状态" /></SelectTrigger>
          <SelectPopover><ListBox aria-label="选项">
            <ListBox.Item id="all" textValue="全部状态">全部状态<ListBox.ItemIndicator /></ListBox.Item>
            {Object.keys(WORKORDER_STATUS).map(function (k) {
              return <ListBox.Item key={k} id={String(k)}>{WORKORDER_STATUS[k].label}<ListBox.ItemIndicator /></ListBox.Item>;
            })}
          </ListBox></SelectPopover>
        </SelectRoot>
        <Input
          placeholder="搜索工单..."
          style={{ width: 200 }}
          value={keyword.keyword || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { keyword: v }); }); setPage(1); }}
        />
        <Button size="sm" variant="flat" onPress={function () { queryClient.invalidateQueries({ queryKey: ['workOrders'] }); }}>
          刷新
        </Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || '加载失败'}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={workorders}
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

      {/* 新建工单 Modal */}
      <ModalRoot isOpen={createShow} onClose={function () { setCreateShow(false); setCreateForm({}); }}>
        <ModalContainer>
          <ModalHeader>新建工单</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input
                label="工单标题"
                placeholder="请简要描述您的问题"
                value={createForm.title || ''}
                onValueChange={function (v) { setCreateField('title', v); }}
              />
              <SelectRoot
                label="问题分类"
                placeholder="请选择问题分类"
                selectedKey={createForm.category || null}
                onSelectionChange={function (s) { setCreateField('category', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder="请选择" /></SelectTrigger>
                <SelectPopover><ListBox aria-label="选项">
                  {WORKORDER_CATEGORY.map(function (c) {
                    return <ListBox.Item key={c.value} id={String(c.value)}>{c.label}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <TextArea
                label="详细描述"
                placeholder="请详细描述您遇到的问题..."
                value={createForm.description || ''}
                onValueChange={function (v) { setCreateField('description', v); }}
                rows={6}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setCreateShow(false); setCreateForm({}); }}>取消</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={createMutation.isPending}
              onPress={function () {
                if (!createForm.title) { toast('请输入工单标题', { variant: 'warning' }); return; }
                if (!createForm.category) { toast('请选择问题分类', { variant: 'warning' }); return; }
                if (!createForm.description) { toast('请输入详细描述', { variant: 'warning' }); return; }
                createMutation.mutate(createForm);
              }}
            >
              提交工单
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 工单详情 Modal */}
      <ModalRoot isOpen={detailShow} onClose={function () { setDetailShow(false); setDetailId(null); }} size="lg">
        <ModalContainer>
          <ModalHeader>工单详情</ModalHeader>
          <ModalBody>
            {detailQuery.isLoading ? (
              <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="md" /></div>
            ) : detailOrder ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: 18 }}>{detailOrder.title}</h3>
                  <span style={{ color: 'var(--text-secondary, #525252)', fontSize: 13 }}>{WORKORDER_STATUS[detailOrder.status] ? WORKORDER_STATUS[detailOrder.status].label : detailOrder.status}</span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--text-tertiary, #737373)' }}>
                  <span>分类：{categoryLabel(detailOrder.category)}</span>
                  <span style={{ marginLeft: 16 }}>创建时间：{fmtTime(detailOrder.createdAt)}</span>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary, #737373)', marginBottom: 4 }}>描述</div>
                  <div style={{ whiteSpace: 'pre-wrap', fontSize: 14 }}>{detailOrder.description}</div>
                </div>
                {detailOrder.reply && (
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-tertiary, #737373)', marginBottom: 4 }}>回复</div>
                    <div style={{ whiteSpace: 'pre-wrap', fontSize: 14, background: 'var(--bg-tertiary, #f5f5f5)', padding: 12, borderRadius: 6 }}>{detailOrder.reply}</div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-tertiary, #737373)' }}>暂无详情</div>
            )}
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setDetailShow(false); setDetailId(null); }}>关闭</Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
