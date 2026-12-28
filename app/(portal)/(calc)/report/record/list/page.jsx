'use client';
import { t as i18nText, useT as useI18nTick } from '@/lib/i18n/i18n';

// /report/record/list — 数据生成（'use client' + React Query + HeroUI）
// 对齐 v1 RecordList：数据记录列表 + 搜索 + 分页 + 新增/编辑数据 + 生成 + 下载 + 预览
// API：/report/record/list / create / generate / preview (blob) + /report/template/list
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button, Spinner, Alert, ListBox } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input, TextArea, SelectRoot, SelectTrigger, SelectValue, SelectPopover } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes());
}

export default function ReportRecordPage() { useI18nTick();
  var queryClient = useQueryClient();

  var router = useRouter();
  var [searchParams, setSearchParams] = useSearchParams();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [editShow, setEditShow] = useState(false);
  var [editCurr, setEditCurr] = useState({});
  var [form, setForm] = useState({});
  var [previewLoading, setPreviewLoading] = useState(false);

  // URL ?template_id= 预筛选（对齐 v1 componentDidMount 读 URLSearchParams）
  var urlTemplateId = searchParams.get('template_id');

  // 模板下拉
  var templatesQuery = useQuery({
    queryKey: ['reportTemplatesAll'],
    queryFn: function () {
      return apis.reportTemplateList({ pageNumber: 1, pageSize: 100 });
    },
  });
  var templates = (templatesQuery.data && templatesQuery.data.data && templatesQuery.data.data.data) || [];

  // 记录列表
  var listQuery = useQuery({
    queryKey: ['reportRecords', keyword, page, pageSize, urlTemplateId],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      if (urlTemplateId) para.template_id = parseInt(urlTemplateId, 10);
      return apis.reportRecordList(para);
    },
  });
  var records = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 新增/编辑记录（对齐 v1 handleSubmit → /report/record/create）
  var saveMutation = useMutation({
    mutationFn: function (payload) {
      var para = Object.assign({}, payload);
      delete para.variables;
      if (Object.keys(editCurr).length > 0) para.id = editCurr.id;
      return apis.reportRecordCreate(para);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(editCurr.id ? i18nText('更新成功') : i18nText('创建成功'), { variant: 'success' });
        setEditShow(false);
        setEditCurr({});
        setForm({});
        queryClient.invalidateQueries({ queryKey: ['reportRecords'] });
      } else {
        toast((res.data && res.data.msg) || i18nText('操作失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('操作失败'), { variant: 'error' });
    },
  });

  // 生成报表（对齐 v1 handleGenerate → /report/generate）
  var generateMutation = useMutation({
    mutationFn: function (recordId) {
      return apis.reportGenerate({ record_id: recordId });
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast(i18nText('生成成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['reportRecords'] });
      } else {
        toast((res.data && res.data.msg) || i18nText('生成失败'), { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || i18nText('生成失败'), { variant: 'error' });
    },
  });

  // 预览（对齐 v1 handlePreview → /report/record/preview blob）
  var handlePreview = function (recordId) {
    setPreviewLoading(true);
    apis.reportPreview({ record_id: recordId }).then(function (res) {
      setPreviewLoading(false);
      var blob = res.data;
      var url = URL.createObjectURL(blob);
      var newWindow = window.open(url, '_blank');
      if (newWindow) {
        newWindow.opener = null;
        newWindow.blur();
      }
    }).catch(function () {
      setPreviewLoading(false);
      toast(i18nText('预览失败'), { variant: 'error' });
    });
  };

  // 下载（对齐 v1 handleDownload：有 file_url 直接开，否则先 generate）
  var handleDownload = function (row) {
    if (row.file_url) {
      var newWindow = window.open(row.file_url, '_blank');
      if (newWindow) {
        newWindow.opener = null;
        newWindow.blur();
      }
    } else {
      generateMutation.mutate(row.id);
    }
  };

  var onNew = function () {
    setEditCurr({});
    var init = { template_id: urlTemplateId ? parseInt(urlTemplateId, 10) : undefined };
    setForm(init);
    setEditShow(true);
  };

  var onEdit = function (row) {
    if (row && row.template && row.template.id) {
      setForm({
        template_id: row.template.id,
        record: row.record,
        variables: row.variables,
      });
    } else {
      setForm({});
    }
    setEditCurr(row || {});
    setEditShow(true);
  };

  var setField = function (key, value) {
    setForm(function (f) { return Object.assign({}, f, { [key]: value }); });
  };

  var clearTemplateFilter = function () {
    if (urlTemplateId) {
      var params = new URLSearchParams(searchParams);
      params.delete('template_id');
      setSearchParams(params, { replace: true });
    }
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'template', title: i18nText('模板名称'), render: function (v, row) { return row.template ? row.template.name : '-' } },
    { key: 'record', title: i18nText('数据'), render: function (v) {
        if (!v) return '-';
        try {
          var data = JSON.parse(v);
          return JSON.stringify(data).substring(0, 50) + '...';
        } catch (e) {
          return String(v).substring(0, 50);
        }
      } },
    { key: 'file_url', title: i18nText('状态'), render: function (v) {
        return (
          <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 12,
            background: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)',
            color: '#fff',
          }}>
            {v ? i18nText('已生成') : i18nText('未生成')}
          </span>
        );
      } },
    { key: 'created_at', title: i18nText('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'actions', title: i18nText('操作'), render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="sm" variant="light" color="primary" onPress={function () { onEdit(row); }}>{i18nText("编辑")}</Button>
            <Button size="sm" variant="light" isPending={previewLoading} onPress={function () { handlePreview(row.id); }}>{i18nText("预览")}</Button>
            <Button
              size="sm"
              variant="light"
              isPending={generateMutation.isPending && generateMutation.variables === row.id}
              onPress={function () { generateMutation.mutate(row.id); }}
            >{i18nText("生成")}</Button>
            <Button size="sm" variant="light" onPress={function () { handleDownload(row); }}>{i18nText("下载")}</Button>
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={i18nText("数据生成")}
        subTitle={i18nText("录入业务数据，根据模板生成 Excel 报表")}
      />

      {/* 搜索栏 */}
      <div
        style={{
          display: 'flex', gap: 12, marginTop: 16, flexWrap: 'wrap', alignItems: 'center',
          padding: 'var(--space-md, 16px)', border: '1px solid var(--border, #e8e8e8)',
          borderRadius: 'var(--radius, 8px)', background: 'var(--bg-secondary, #fafafa)',
        }}
      >
        <SelectRoot
          placeholder={i18nText("请选择模板")}
          style={{ width: 220 }}
          selectedKey={urlTemplateId ? urlTemplateId : (keyword.template_id ? String(keyword.template_id) : null)}
          onSelectionChange={function (s) {
            var tid = s === 'all' ? '' : s;
            var params = new URLSearchParams(searchParams);
            if (tid) { params.set('template_id', tid); } else { params.delete('template_id'); }
            setSearchParams(params, { replace: true });
            setPage(1);
          }}
        >
          <SelectTrigger><SelectValue placeholder={i18nText("请选择模板")} /></SelectTrigger>
          <SelectPopover><ListBox aria-label={i18nText("选项")}>
            {templates.map(function (t) {
              return <ListBox.Item key={t.id} id={String(t.id)}>{t.name}<ListBox.ItemIndicator /></ListBox.Item>;
            })}
          </ListBox></SelectPopover>
        </SelectRoot>
        {urlTemplateId && (
          <Button size="sm" variant="light" onPress={clearTemplateFilter}>{i18nText("清除筛选")}</Button>
        )}
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{i18nText("查询")}</Button>
        <Button size="sm" variant="solid" onPress={onNew}>{i18nText("新增数据")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || i18nText('加载失败')}</Alert>}

      {!listQuery.isLoading && !listQuery.isError && (
        <DataGrid
          dataSource={records}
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

      {/* 新增/编辑记录 Modal */}
      <ModalRoot isOpen={editShow} onClose={function () { setEditShow(false); }}>
        <ModalContainer>
          <ModalHeader>{editCurr.id ? i18nText('编辑数据') : i18nText('新增数据')}</ModalHeader>
          <ModalBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <SelectRoot
                label={i18nText("模板")}
                placeholder={i18nText("请选择模板")}
                selectedKey={form.template_id ? String(form.template_id) : null}
                isDisabled={!!editCurr.id}
                onSelectionChange={function (s) { setField('template_id', s === 'all' ? undefined : s); }}
              >
                <SelectTrigger><SelectValue placeholder={i18nText("请选择模板")} /></SelectTrigger>
                <SelectPopover><ListBox aria-label={i18nText("选项")}>
                  {templates.map(function (t) {
                    return <ListBox.Item key={t.id} id={String(t.id)}>{t.name}<ListBox.ItemIndicator /></ListBox.Item>;
                  })}
                </ListBox></SelectPopover>
              </SelectRoot>
              <TextArea
                label={i18nText("数据 JSON")}
                placeholder={i18nText('{"name":"商品A","qty":100,"price":99.50}')}
                description={i18nText('{"name":"商品A","qty":100,"price":99.50} 或 [{"name":"A"},{"name":"B"}]')}
                value={form.record || ''}
                onValueChange={function (v) { setField('record', v); }}
                rows={8}
              />
              <TextArea
                label={i18nText("模板变量")}
                placeholder={i18nText('{"user":"管理员","date":"2026-09-07"} 用于头尾和单元格的动态替换')}
                value={form.variables || ''}
                onValueChange={function (v) { setField('variables', v); }}
                rows={3}
              />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button
              size="sm"
              variant="light"
              onPress={function () {
                // 预览当前表单
                if (!form.template_id) { toast(i18nText('请先选择模板'), { variant: 'warning' }); return; }
                if (!form.record) { toast(i18nText('请输入业务数据'), { variant: 'warning' }); return; }
                try { JSON.parse(form.record); } catch (e) { toast(i18nText('数据 JSON 格式错误，请检查'), { variant: 'error' }); return; }
                var variables = {};
                if (form.variables) {
                  try { variables = JSON.parse(form.variables); } catch (e) { toast(i18nText('变量 JSON 格式错误，请检查'), { variant: 'error' }); return; }
                }
                var params = { template_id: parseInt(String(form.template_id), 10), record: form.record, variables: variables };
                setPreviewLoading(true);
                apis.reportPreview(params).then(function (res) {
                  setPreviewLoading(false);
                  var blob = res.data;
                  var url = URL.createObjectURL(blob);
                  var newWindow = window.open(url, '_blank');
                  if (newWindow) {
                    newWindow.opener = null;
                    newWindow.blur();
                  }
                }).catch(function () {
                  setPreviewLoading(false);
                  toast(i18nText('预览失败'), { variant: 'error' });
                });
              }}
            >
              {i18nText("预览 Excel")}
            </Button>
            <Button size="sm" variant="flat" onPress={function () { setEditShow(false); }}>{i18nText("取消")}</Button>
            <Button
              size="sm"
              variant="solid"
              isPending={saveMutation.isPending}
              onPress={function () {
                if (form.record) {
                  try { JSON.parse(form.record); } catch (e) { toast(i18nText('数据 JSON 格式错误，请检查'), { variant: 'error' }); return; }
                }
                if (!form.template_id) { toast(i18nText('请选择模板'), { variant: 'warning' }); return; }
                if (!form.record) { toast(i18nText('请输入业务数据 JSON'), { variant: 'warning' }); return; }
                saveMutation.mutate(form);
              }}
            >
              {i18nText("提交保存")}
            </Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
