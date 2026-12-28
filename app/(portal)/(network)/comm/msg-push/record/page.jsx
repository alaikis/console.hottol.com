'use client';

// /comm/msg-push/record — 消息推送历史记录（'use client' + React Query + HeroUI）
// 对齐 v1 Record：推送记录列表 + 搜索 + 分页 + 重新发送 + HTML 查看
// API：message/push/message/record / message/push/message/resend
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@/lib/query';
import {
  Button, Spinner, Alert } from '@heroui/react';
import { ModalRoot, ModalBody, ModalHeader, ModalContainer, ModalFooter } from '@/components/Modal';
import { Input } from '@/components/FormControls';
import { DataGrid } from '@/components/DataGrid';
import { PageHeader } from '@/components/PageHeader';
import { toast } from '@heroui/react';
import apis from '@/lib/apis';

// 简易 HTML 净化（移除 script 与 on* 事件处理器）
function sanitizeHtml(html) {
  if (!html) return '';
  var sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  sanitized = sanitized.replace(/\s+on\w+\s*=\s*["'][^"']*["']/gi, '');
  sanitized = sanitized.replace(/\s+on\w+\s*=\s*[^\s]*/gi, '');
  return sanitized;
}

function fmtTime(v) {
  if (!v) return '-';
  var dd = new Date(v);
  return dd.toLocaleDateString() + ' ' + dd.toLocaleTimeString();
}

export default function MsgPushRecordPage() {
  var queryClient = useQueryClient();


  var [keyword, setKeyword] = useState({});
  var [page, setPage] = useState(1);
  var [pageSize, setPageSize] = useState(20);
  var [htmlShow, setHtmlShow] = useState(false);
  var [htmlContent, setHtmlContent] = useState('');

  // 记录列表（对齐 v1 → message/push/message/record）
  var listQuery = useQuery({
    queryKey: ['pushRecords', keyword, page, pageSize],
    queryFn: function () {
      var para = { pageNumber: page, pageSize: pageSize };
      Object.assign(para, keyword);
      return apis.messagePushHistory(para);
    },
  });
  var records = (listQuery.data && listQuery.data.data && listQuery.data.data.data) || [];
  var total = (listQuery.data && listQuery.data.data && listQuery.data.data.total) || 0;

  // 重新发送（对齐 v1 → message/push/message/resend）
  var resendMutation = useMutation({
    mutationFn: function (id) {
      return apis.messagePushResend(id);
    },
    onSuccess: function (res) {
      if (res.data && res.data.code === 200) {
        toast('消息推送成功', { variant: 'success' });
        queryClient.invalidateQueries({ queryKey: ['pushRecords'] });
      } else {
        toast((res.data && res.data.msg) || '推送失败', { variant: 'error' });
      }
    },
    onError: function (err) {
      toast((err && err.message) || '推送失败', { variant: 'error' });
    },
  });

  var columns = [
    { key: 'id', title: 'ID' },
    { key: 'state_text', title: '进度' },
    { key: 'created_at', title: '发信时间', render: function (v) { return fmtTime(v) } },
    { key: 'group', title: '群发消息', render: function (v, row) {
        return row.account ? (row.account.is_group ? '是' : '否') : '-';
      } },
    { key: 'channel', title: '通道', render: function (v, row) {
        return row.account && row.account.push_channel ? row.account.push_channel.id : '-';
      } },
    { key: 'audience', title: '受众', render: function (v, row) {
        return row.account ? row.account.show_name : '-';
      } },
    { key: 'account', title: '绑定帐户', render: function (v, row) {
        return row.account ? row.account.user_name : '-';
      } },
    { key: 'content', title: '内容', render: function (v, row) {
        if (row.msg_type === 'html') {
          return (
            <Button
              size="sm"
              variant="light"
              onPress={function () {
                setHtmlContent(row.arguments || '');
                setHtmlShow(true);
              }}
            >
              点击查询
            </Button>
          );
        }
        return <strong>{row.arguments || '-'}</strong>;
      } },
    { key: 'effected', title: '已生效', render: function (v) {
        return <span style={{ color: v ? 'var(--success, #16a34a)' : 'var(--text-tertiary, #737373)' }}>{v ? '是' : '否'}</span>;
      } },
    { key: 'ret_msg', title: '报错信息', render: function (v) { return v || '-' } },
    { key: 'actions', title: '操作', render: function (v, row) {
        return (
          <span style={{ display: 'inline-flex', gap: 8 }}>
            {!row.effected && (
              <Button
                size="sm"
                variant="light"
                color="primary"
                isPending={resendMutation.isPending && resendMutation.variables === row.id}
                onPress={function () { resendMutation.mutate(row.id); }}
              >
                重新发送
              </Button>
            )}
          </span>
        );
      } },
  ];

  return (
    <div>
      <PageHeader
        title="消息推送历史记录"
        subTitle="详细记录消息推送的信息以及失败原因，推送状态等"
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
          placeholder="收件人"
          style={{ width: 200 }}
          value={keyword.account__show_name__contains || ''}
          onValueChange={function (v) { setKeyword(function (k) { return Object.assign({}, k, { account__show_name__contains: v }); }); }}
        />
        <Button size="sm" variant="flat" onPress={function () { setPage(1); }}>快速搜索</Button>
      </div>

      {listQuery.isLoading && <div style={{ textAlign: 'center', padding: 40 }}><Spinner size="lg" /></div>}
      {listQuery.isError && <Alert color="danger" variant="soft">{(listQuery.error && listQuery.error.message) || '加载失败'}</Alert>}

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
          <Button size="sm" variant="flat" isDisabled={page <= 1} onPress={function () { setPage(function (p) { return p - 1; }) }}>上一页</Button>
          <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--text-secondary, #525252)' }}>
            第 {page} 页 / 共 {Math.ceil(total / pageSize)} 页
          </span>
          <Button size="sm" variant="flat" isDisabled={page >= Math.ceil(total / pageSize)} onPress={function () { setPage(function (p) { return p + 1; }) }}>下一页</Button>
        </div>
      )}

      {/* HTML 内容查看 Modal */}
      <ModalRoot isOpen={htmlShow} onClose={function () { setHtmlShow(false); setHtmlContent(''); }}>
        <ModalContainer>
          <ModalHeader>消息内容</ModalHeader>
          <ModalBody>
            <div style={{ padding: 12 }}>
              <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(htmlContent) }} />
            </div>
          </ModalBody>
          <ModalFooter>
            <Button size="sm" variant="flat" onPress={function () { setHtmlShow(false); setHtmlContent(''); }}>关闭</Button>
          </ModalFooter>
        </ModalContainer>
      </ModalRoot>
    </div>
  );
}
