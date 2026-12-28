'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /files/generate/task — 文档生成任务（'use client' + React Query + HeroUI）
// 对齐 v1 XlsGenerateTask：任务列表 + 搜索 + 分页 + 重新生成 + 手动推送 + 文件下载 + 在线查看
// API：/file-cloud/generate/task/list / /file-cloud/generate/task/re-execute
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  return dd.getFullYear() + '-' + pad(dd.getMonth() + 1) + '-' + pad(dd.getDate()) + ' ' + pad(dd.getHours()) + ':' + pad(dd.getMinutes()) + ':' + pad(dd.getSeconds());
}

// 解析 result JSON 取 url（对齐 v1：result 可能为 JSON 字符串或已解析对象）
function getResultUrl(row) {
  if (!row.result) return '';
  try {
    var parsed = typeof row.result === 'string' ? JSON.parse(row.result) : row.result;
    return parsed.url || '';
  } catch (e) {
    return '';
  }
}

function normalizeFileUrl(url) {
  if (!url) return '';
  return url.startsWith('http') ? url : 'https:' + url;
}

export default function XlsGenerateTaskPage() { useI18nTick();
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [workLoading, setWorkLoading] = useState({});

  // 任务列表（对齐 v1 tableDataSync → /file-cloud/generate/task/list）
  var listQuery = useQuery({
    queryKey: ['xlsGenerateTasks', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.fileCloudGenerateTaskList(para);
    },
  });
  var tasks = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 重新生成 / 手动推送（对齐 v1 → /file-cloud/generate/task/re-execute）
  var workMutation = useMutation({
    mutationFn: function (vars) {
      return apis.fileCloudGenerateTaskMeshWork(vars.taskId, vars.workCode);
    },
    onSuccess: function (res, vars) {
      setWorkLoading(function (w) { var n = Object.assign({}, w); delete n[vars.taskId + '_' + vars.workCode]; return n; });
      if (res.data && res.data.code === 200) {
        toast(vars.workCode === 'generate' ? t('重新生成已推送，结果将异步落库') : t('手动推送成功'), { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['xlsGenerateTasks'] });
      } else {
        toast((res.data && res.data.msg) || t('推送失败'), { variant: 'error' });
      }
    },
    onError: function (err, vars) {
      setWorkLoading(function (w) { var n = Object.assign({}, w); delete n[vars.taskId + '_' + vars.workCode]; return n; });
      toast((err && err.message) || t('推送失败'), { variant: 'error' });
    },
  });

  var triggerWork = function (taskId, workCode) {
    setWorkLoading(function (w) { return Object.assign({}, w, { [taskId + '_' + workCode]: true }); });
    workMutation.mutate({ taskId: taskId, workCode: workCode });
  };

  // 文件下载（对齐 v1：createElement('a') download 触发）
  var downloadFile = function (row) {
    var fileUrl = normalizeFileUrl(getResultUrl(row));
    if (!fileUrl) {
      toast(t('尚无生成结果，请先执行重新生成'), { variant: 'warning' });
      return;
    }
    var link = document.createElement('a');
    link.href = fileUrl;
    link.download = row.name + '.' + row.target_suffix;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 在线查看（对齐 v1：Office 在线预览 view.officeapps.live.com）
  var viewOnline = function (row) {
    var fileUrl = normalizeFileUrl(getResultUrl(row));
    if (!fileUrl) {
      toast(t('尚无生成结果，无法在线查看'), { variant: 'warning' });
      return;
    }
    var targetUrl = 'https://view.officeapps.live.com/op/view.aspx?src=' + encodeURI(fileUrl);
    window.open(targetUrl, '_blank');
  };

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'name', title: t('任务名称'), render: function (v, row) {
        return (
          <div>
            <strong style={{ fontSize: 14 }}>{v}</strong>
            {row.remark && <div style={{ fontSize: 12, color: 'var(--text-tertiary, #737373)' }}>{row.remark}</div>}
          </div>
        );
      } },
    { key: 'code', title: t('验证代码'), render: function (v) { return v || t('无') } },
    { key: 'generate_type', title: t('生成类型') },
    { key: 'target_suffix', title: t('文件格式'), render: function (v) { return v ? String(v).toUpperCase() : '-' } },
    { key: 'created_at', title: t('创建时间'), render: function (v) { return fmtTime(v) } },
    { key: 'state', title: t('可用'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        var hasResult = !!getResultUrl(row);
        var canViewOnline = ['xls', 'xlsx', 'csv'].indexOf(String(row.target_suffix || '').toLowerCase()) !== -1;
        var generatePending = workLoading[row.id + '_generate'];
        var notifyPending = workLoading[row.id + '_notify'];
        return (
          <span style={{ display: 'inline-flex', gap: 8, flexWrap: 'wrap' }}>
            <Button size="sm" variant="light" color="primary" isPending={!!generatePending} onPress={function () { triggerWork(row.id, 'generate'); }}>
              {t("重新生成")}
            </Button>
            {hasResult && (
              <Button size="sm" variant="light" isPending={!!notifyPending} onPress={function () { triggerWork(row.id, 'notify'); }}>
                {t("手动推送")}
              </Button>
            )}
            {hasResult && (
              <Button size="sm" variant="light" onPress={function () { downloadFile(row); }}>
                {t("文件下载")}
              </Button>
            )}
            {hasResult && canViewOnline && (
              <Button size="sm" variant="light" onPress={function () { viewOnline(row); }}>
                {t("在线查看")}
              </Button>
            )}
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title={t("文档生成任务")}
        subTitle={t("文档生成任务查看，手动生成（结果由 Celery 异步落库）")}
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
          placeholder={t("任务名称")}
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
          dataSource={tasks}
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
    </div>
  );
}
