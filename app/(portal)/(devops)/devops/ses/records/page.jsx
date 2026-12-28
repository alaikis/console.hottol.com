'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// /devops/ses/records — 邮件记录（'use client' + React Query + HeroUI）
// 对齐 v1 SesRecords：邮件记录列表 + 搜索 + 分页 + 查看邮件（Drawer）
// API：apis.sesRecord（message/sesrecord）
import { useState } from 'react';
import { useQuery } from '@/lib/query';
import { Button, Spinner, Alert } from '@heroui/react';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

// 简易 HTML 净化（对齐 v1 sanitizeHtml：移除 script 标签与 on* 事件处理器）
function sanitizeHtml(html) {
  if (!html) return '';
  var sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, '');
  sanitized = sanitized.replace(/\s+on\w+\s*=\s*[^\s]*/gi, '');
  return sanitized;
}

export default function SesRecordsPage() { useI18nTick();

  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [viewRow, setViewRow] = useState(null);

  // 邮件记录列表
  var listQuery = useQuery({
    queryKey: ['sesrecords', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.sesRecord(para);
    },
  });
  var records = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'sender', title: t('发件箱'), render: function (v, row) {
        var acct = row.account || {};
        return acct.email_address ? acct.email_address + '@' + (acct.domain ? acct.domain.domain : '') : '-';
      } },
    { key: 'destination', title: t('收件人') },
    { key: 'subject', title: t('发件主题'), render: function (v) { return v || '-' } },
    { key: 'has_sent', title: t('发送成功'), render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--danger, #ef4444)' }}>{v ? t('是') : t('否')}</span>;
      } },
    { key: 'create_at', title: t('发件时间'), render: function (v) {
        if (!v) return '-';
        var dd = new Date(v);
        return dd.toLocaleDateString() + ' ' + dd.toLocaleTimeString();
      } },
    { key: 'actions', title: t('操作'), render: function (v, row) {
        return (
          <Button size="sm" variant="light" onPress={function () { setViewRow(row); }}>
            {t("查看邮件")}
          </Button>
        );
      } },
  ];

  // 查看邮件 Drawer 内容
  var viewContent = function () {
    if (!viewRow) return null;
    var row = viewRow;
    var isHtml = row.content && String(row.content).trim().charAt(0) === '<';
    var attachments = null;
    if (row.attachment && row.attachment !== '') {
      try {
        attachments = JSON.parse(row.attachment);
      } catch (e) {
        attachments = [];
      }
    }
    var dd = row.create_at ? new Date(row.create_at) : null;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ fontSize: '1.6em', margin: 0 }}>{row.subject || t('(无主题)')}</h2>
        <small style={{ color: 'var(--text-tertiary, #737373)' }}>
          {dd ? dd.toLocaleDateString() + ' ' + dd.toLocaleTimeString() : ''}
        </small>
        {attachments && attachments.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {attachments.map(function (att, idx) {
              return (
                <a
                  key={idx}
                  href={att.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--primary, #1a1a1a)', textDecoration: 'underline', fontSize: 13 }}
                >
                  {att.name || t('附件 ') + (idx + 1)}
                </a>
              );
            })}
          </div>
        )}
        <hr style={{ border: 'none', borderTop: '1px solid var(--border, #e8e8e8)', margin: '8px 0' }} />
        {isHtml ? (
          <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(row.content) }} />
        ) : (
          <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{row.content}</div>
        )}
      </div>
    );
  };

  return (
    <div>
      <PageHeader
        title={t("邮件记录")}
        subTitle={t("邮件推送记录")}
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
          placeholder={t("收件人")}
          style={{ width: 200 }}
          value={keyword.destination || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { destination: v }); }); }}
        />
        <Input
          placeholder={t("邮件主题")}
          style={{ width: 240 }}
          value={keyword.subject__icontains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { subject__icontains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>{t("快速搜索")}</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || t('加载失败')}</Alert>}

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
          <Button size="sm" variant="flat" isDisabled={page <= 1} onPress={function () { setPage(function (p) { return p - 1; }) }}>{t("上一页")}</Button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
            {t("第")} {page} {t("页 / 共")} {Math.ceil(total / pageSize)} {t("页")}
          </span>
          <Button size="sm" variant="flat" isDisabled={page >= Math.ceil(total / pageSize)} onPress={function () { setPage(function (p) { return p + 1; }) }}>{t("下一页")}</Button>
        </div>
      )}

      {/* 查看邮件侧栏（固定右抽屉，替代 antd Drawer） */}
      {viewRow && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            right: 0,
            bottom: 0,
            width: '42vw',
            maxWidth: 720,
            background: 'var(--bg, #fff)',
            borderLeft: '1px solid var(--border, #e8e8e8)',
            boxShadow: 'var(--shadow-lg, 0 10px 40px rgba(0,0,0,0.12))',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: 'var(--space-md, 16px)', borderBottom: '1px solid var(--border, #e8e8e8)',
            }}
          >
            <strong>{t("查看邮件")}</strong>
            <Button size="sm" variant="light" onPress={function () { setViewRow(null); }}>
              {t("关闭")}
            </Button>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-lg, 24px)' }}>
            {viewContent()}
          </div>
        </div>
      )}
    </div>
  );
}
