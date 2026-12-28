'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /report/template/list — 模板设计（'use client' + React Query + HeroUI）
// 对齐 v1 TemplateList：模板列表 + 搜索 + 分页 + 新建/编辑模板 + 删除 + 测试生成（简化，不含 AI 流式生成/可视化设计器）
// API：/report/template/list / create / delete / mock_data / test_generate
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { useRouter } from 'next/navigation';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { ConfirmDialog, useConfirm } from '@/components/ConfirmDialog';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes());
}

export default function ReportTemplatePage() { useI18nTick();
  var queryClient = useQueryClient();

  var confirm = useConfirm();
  var router = useRouter();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [testShow, setTestShow] = useState(false);
  var [testCurr, setTestCurr] = useState(null);
  var [testForm, setTestForm] = useState({ row_count: '5', variables: '' });
  var [mockData, setMockData] = useState(null);

  // 模板列表
  var listQuery = useQuery({
    queryKey: ['reportTemplates', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.reportTemplateList(para);
    },
  });
  var templates = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 新建/编辑模板（对齐 v1 handleSubmit → /report/template/create）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.reportTemplateCreate(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(editCurr.id ? t('更新成功') : t('创建成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['reportTemplates'] });
      } else {
        toast((res.data && res.data.msg) || t('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('操作失败'), { variant: 'error' });
    },
  });

  // 删除模板（对齐 v1 handleDelete → /report/template/delete）
  var deleteMutation = useMutation({
    mutationFn: function (id) {
      return apis.reportTemplateDelete({ id: id });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(t('删除成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['reportTemplates'] });
      } else {
        toast((res.data && res.data.msg) || t('删除失败'), { variant: 'error' });
      }
      confirm.close();
    },
    onError: function (err) {
      toast((err && err.message) || t('删除失败'), { variant: 'error' });
      confirm.close();
    },
  });

  // 生成 mock 数据（对齐 v1 handleTestGenerateMock → /report/template/mock_data）
  var mockMutation = useMutation({
    mutationFn: function (payload) {
      var params = { template_id: testCurr.id, row_count: parseInt(payload.row_count) || 5 };
      if (payload.variables) {
        try { JSON.parse(payload.variables); } catch (e) { throw new Error(t('变量 JSON 格式错误，请检查')); }
        params.variables = payload.variables;
      }
      return apis.reportTemplateMockData(params);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data) {
        var dataArray = res.data.data.data || [];
        setMockData({
          record: JSON.stringify(dataArray, null, 2),
          rowCount: dataArray.length,
        });
      } else {
        toast((res.data && res.data.msg) || t('生成 mock 数据失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('生成 mock 数据失败'), { variant: 'error' });
    },
  });

  // 测试生成并下载（对齐 v1 handleTestGenerateDownload → /report/template/test_generate）
  var testGenerateMutation = useMutation({
    mutationFn: function (payload) {
      var params = { template_id: testCurr.id, record: payload.record };
      if (payload.variables) {
        try { params.variables = JSON.parse(payload.variables); } catch (e) { /* ignore */ }
      }
      return apis.reportTemplateTestGenerate(params);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200 && res.data.data && res.data.data.file_url) {
        toast(t('生成成功，正在打开文件...'), { variant: 'success' });
        window.open(res.data.data.file_url, '_blank');
        setTestShow(false);
        setTestCurr(null);
        setMockData(null);
        setTestForm({ row_count: '5', variables: '' });
      } else {
        toast((res.data && res.data.msg) || t('测试生成失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || t('测试生成失败'), { variant: 'error' });
    },
  });

  var onNew = function () {
    setEditCurr({});
    setForm({});
    setEditShow(true);
  };

  var onEdit = function (row) {
    setEditCurr(row);
    setForm({
      name: row.name,
      code: row.code,
      header_json: row.header_json,
      body_json: row.body_json,
      footer_json: row.footer_json,
    });
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var openTest = function (row) {
    setTestCurr(row);
    setTestForm({ row_count: '5', variables: '' });
    setMockData(null);
    setTestShow(true);
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('名称') },
    { key: 'code', title: t('编码') },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        var canDelete = !row.record_count || row.record_count === 0;
        return (
          <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{t("编辑")}</Button>
            <Button size="sm" variant="light" onPress={function () { window.location.href = '/report/record/list?template_id=' + row.id; }}>{t("数据生成")}</Button>
            <Button size="sm" variant="light" onPress={function () { openTest(row); }}>{t("测试生成")}</Button>
            <Button
              size="sm"
              variant="light"
              color="danger"
              isDisabled={!canDelete}
              title={canDelete ? '' : t('模板已被 ') + row.record_count + t(' 条数据引用，无法删除')}
              onPress={function () {
                confirm.open({
                  open: true,
                  title: t('确认删除'),
                  content: t('删除后不可恢复，确定要删除此模板吗？'),
                  danger: true,
                  onOk: function () { deleteMutation.mutate(row.id); },
                  onCancel: confirm.close,
                  loading: deleteMutation.isPending,
                });
              }}
            >
              {t("删除")}
            </Button>
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("模板设计")}
        subTitle={t("创建和管理报表模板，定义 Header/Body/Footer 结构")}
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
          placeholder={t("模板名称")}
          style={{ width: 200 }}
          value={keyword.name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("查询")}</Button>
        <Button size="sm" variant="solid" onPress={onNew}>{t("新建模板")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={templates}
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

      {/* 新建/编辑模板 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr.id ? t('编辑模板') : t('新建模板')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label={t("名称")} placeholder={t("模板名称")} value={form.name || ''} onValueChange={function (v) { setField('name', v); }} />
              <Input label={t("编码")} placeholder={t("如 invoice_report")} value={form.code || ''} onValueChange={function (v) { setField('code', v); }} />
              <TextArea
                label="Header JSON"
                placeholder={t('{"rows":[{"cells":[{"value":"标题","style":"title","colspan":3}]}]}')}
                description={t('{"rows":[{"height":36,"cells":[{"value":"标题","style":"title","colspan":3,"background":"1F4E79","color":"FFFFFF","bold":true,"font_size":16,"align":"center"}]}]}')}
                value={form.header_json || ''}
                onValueChange={function (v) { setField('header_json', v); }}
                rows={5}
              />
              <TextArea
                label="Body JSON"
                placeholder={t('{"columns":[{"key":"name","label":"名称","width":20,"align":"left"}]}')}
                description={t('{"columns":[{"key":"name","label":"名称","width":20,"align":"left","header_background":"4472C4","header_color":"FFFFFF","header_bold":true}]}')}
                value={form.body_json || ''}
                onValueChange={function (v) { setField('body_json', v); }}
                rows={5}
              />
              <TextArea
                label="Footer JSON"
                placeholder={t('{"rows":[{"cells":[{"value":"制单人：{{user}}","style":"footer-label"}]}]}')}
                value={form.footer_json || ''}
                onValueChange={function (v) { setField('footer_json', v); }}
                rows={5}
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
                // JSON 校验
                var jsonFields = ['header_json', 'body_json', 'footer_json'];
                for (var i = 0; i < jsonFields.length; i++) {
                  var key = jsonFields[i];
                  if (form[key]) {
                    try { JSON.parse(form[key]); } catch (e) { toast(key + t(' JSON 格式错误，请检查'), { variant: 'error' }); return; }
                  }
                }
                if (!form.name) { toast(t('请输入模板名称'), { variant: 'warning' }); return; }
                if (!form.code) { toast(t('请输入唯一编码'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {t("提交保存")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

      {/* 测试生成 Modal（两步：生成 mock → 下载） */}
      <ModalRoot isOpen={testShow} onClose={function () { setTestShow(false); setTestCurr(null); setMockData(null); }} size="lg">
        <ModalContainer>
          <ModalHeader>{t("测试生成：")}{testCurr ? testCurr.name : ''}</ModalHeader>
          <ModalBody>
            {!mockData ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Input
                  label={t("生成行数")}
                  placeholder={t("1-50，默认 5")}
                  value={testForm.row_count}
                  onValueChange={function (v) { setTestForm(function (f) { return Object.assign({}, f, { row_count: v }); }); }}
                />
                <TextArea
                  label={t("模板变量（JSON）")}
                  placeholder={t('{"user":"管理员","date":"2026-09-07"} 用于头尾和单元格的动态替换')}
                  value={testForm.variables}
                  onValueChange={function (v) { setTestForm(function (f) { return Object.assign({}, f, { variables: v }); }); }}
                  rows={3}
                />
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <TextArea
                  label={t("Mock 数据（JSON，可编辑）")}
                  value={mockData.record}
                  onValueChange={function (v) { setMockData(function (m) { return Object.assign({}, m, { record: v }); }); }}
                  rows={8}
                />
                <div style={{ marginBottom: 8, color: 'var(--text-tertiary, #737373)', fontSize: 12 }}>
                  {t("已生成")} {mockData.rowCount} {t("行数据，可直接修改后下载")}
                </div>
              </div>
            )}
          </ModalBody>
          <ModalFooter>
            {mockData && (
              <Button size="sm" variant="flat" onPress={function () { setMockData(null); }}>{t("上一步")}</Button>
            )}
            {!mockData ? (
              <Button
                size="sm"
                variant="solid"
                isPending={mockMutation.isPending}
                onPress={function () { mockMutation.mutate(testForm); }}
              >
                {t("生成 Mock 数据")}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="solid"
                isPending={testGenerateMutation.isPending}
                onPress={function () {
                  testGenerateMutation.mutate({ record: mockData.record, variables: testForm.variables });
                }}
              >
                {t("生成并下载 Excel")}
              </Button>
            )}
            <Button size="sm" variant="flat" onPress={function () { setTestShow(false); setTestCurr(null); setMockData(null); }}>{t("关闭")}</Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>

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
