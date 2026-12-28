'use client';

// DataGrid — 列表表格包装件（封装 HeroUI Table 受控 data 模型，props 贴近 antd Table）
// 57 页列表页重写时 import DataGrid 替代 antd <Table dataSource columns pagination>
// HeroUI Table 是 Radix 受控模型（Table.Collection 按 data + columns 渲染），
// 本包装件把 antd 的 dataSource/columns/pagination 映射到 HeroUI 列定义 + 分页

import { useState, useMemo } from 'react';
import {
  TableRoot,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  PaginationItem,
  PaginationLink,
  Spinner,
  Card,
  CardContent,
} from '@heroui/react';

// antd column（{title, dataIndex, render}）→ HeroUI 列定义
function normalizeColumns(columns = []) {
  return columns.map((col, idx) => ({
    key: col.dataIndex || col.key || String(idx),
    title: col.title || String(col.dataIndex || idx),
    render: col.render, // antd render(value, record, index) 语义保留
  }));
}

export function DataGrid({
  dataSource = [],
  columns = [],
  loading = false,
  pagination = true,
  pageSize = 10,
  rowKey = 'id',
  title,
  toolbar,
  onRow,
  emptyText = '暂无数据',
  ...rest
}) {
  const [page, setPage] = useState(1);
  const cols = useMemo(() => normalizeColumns(columns), [columns]);

  // 客户端分页（服务端分页时 dataSource 已是当前页数据，pagination=false 或 pageSize 控制）
  const totalPages = pagination ? Math.max(1, Math.ceil(dataSource.length / pageSize)) : 1;
  const pageData = pagination
    ? dataSource.slice((page - 1) * pageSize, page * pageSize)
    : dataSource;

  return (
    <Card className="surface-panel" {...rest}>
      {(title || toolbar) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 'var(--space-md, 16px)',
            borderBottom: '1px solid var(--border, #d4d4d4)',
          }}
        >
          {title && <h3 style={{ margin: 0, fontSize: 'var(--font-size-lg, 16px)' }}>{title}</h3>}
          {toolbar && <div>{toolbar}</div>}
        </div>
      )}

      <CardContent>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-xl, 40px)' }}>
            <Spinner size="lg" />
          </div>
        ) : pageData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-xl, 40px)', color: 'var(--text-tertiary, #737373)' }}>
            {emptyText}
          </div>
        ) : (
          <>
            <TableRoot aria-label="数据表格">
              <TableHeader>
                <TableRow>
                  {cols.map((col) => (
                    <TableCell key={col.key} align="start">
                      <strong style={{ fontSize: 'var(--font-size-sm, 12px)', color: 'var(--text-secondary, #525252)' }}>
                        {col.title}
                      </strong>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageData.map((row, rowIdx) => {
                  const rowKeyVal = row[typeof rowKey === 'function' ? rowKey(row) : rowKey] ?? rowIdx;
                  return (
                    <TableRow
                      key={rowKeyVal}
                      onClick={onRow ? () => onRow(row, rowIdx) : undefined}
                      style={onRow ? { cursor: 'pointer' } : undefined}
                    >
                      {cols.map((col) => {
                        const raw = row[col.key];
                        const cellContent = col.render
                          ? col.render(raw, row, rowIdx)
                          : raw;
                        return (
                          <TableCell key={col.key} align="start">
                            {cellContent == null ? '-' : cellContent}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
              </TableBody>
            </TableRoot>

            {pagination && totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', padding: 'var(--space-sm, 8px) 0' }}>
                <Pagination isLink={false}>
                  <PaginationItem>
                    <PaginationLink
                      isDisabled={page <= 1}
                      onPress={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      上一页
                    </PaginationLink>
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <PaginationItem key={n}>
                      <PaginationLink
                        isCurrent={n === page}
                        onPress={() => setPage(n)}
                      >
                        {n}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationLink
                      isDisabled={page >= totalPages}
                      onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      下一页
                    </PaginationLink>
                  </PaginationItem>
                </Pagination>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default DataGrid;
