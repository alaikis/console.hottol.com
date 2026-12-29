'use client';
import { t, useT as useI18nTick } from '@/lib/i18n/i18n';

// DataGrid — 列表表格包装件（封装 HeroUI v3 Table 复合组件，props 贴近 antd Table）
// 57 页列表页重写时 import DataGrid 替代 antd <Table dataSource columns pagination>
// HeroUI v3 Table 采用 Table / Table.ScrollContainer / Table.Content / Table.Header /
// Table.Column / Table.Body / Table.Row / Table.Cell 复合结构（React Aria Collection）

import { useState, useMemo } from 'react';
import {
  Table,
  Pagination,
  Spinner,
  Card,
  CardContent,
} from '@heroui/react';

// antd column（{title, dataIndex, render}）→ 列定义
function normalizeColumns(columns = []) {
  const usedKeys = {};
  return columns.map((col, idx) => {
    const dataIndex = col.dataIndex || col.key || String(idx);
    let key = String(col.key || col.dataIndex || idx);
    if (usedKeys[key]) {
      let n = 2;
      while (usedKeys[key + '#' + n]) n++;
      key = key + '#' + n;
    }
    usedKeys[key] = true;
    return {
      key,
      dataIndex,
      title: col.title || String(dataIndex),
      render: col.render, // antd render(value, record, index) 语义保留
    };
  });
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
  emptyText = t('暂无数据'),
  ...rest
}) { useI18nTick();
  const [page, setPage] = useState(1);
  const cols = useMemo(() => normalizeColumns(columns), [columns]);

  const totalPages = pagination ? Math.max(1, Math.ceil(dataSource.length / pageSize)) : 1;
  const pageData = pagination
    ? dataSource.slice((page - 1) * pageSize, page * pageSize)
    : dataSource;

  return (
    <Card className="surface-panel" style={{ marginTop: 'var(--space-sm, 8px)' }} {...rest}>
      {(title || toolbar) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 'var(--space-md, 16px)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          {title && <h3 style={{ margin: 0, fontSize: 'var(--font-size-lg, 15px)' }}>{title}</h3>}
          {toolbar && <div>{toolbar}</div>}
        </div>
      )}

      <CardContent>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-xl, 40px)' }}>
            <Spinner size="lg" />
          </div>
        ) : pageData.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 'var(--space-xl, 40px)', color: 'var(--text-tertiary)' }}>
            {emptyText}
          </div>
        ) : (
          <>
            <Table>
              <Table.ScrollContainer>
                <Table.Content aria-label={t("数据表格")}>
                  <Table.Header>
                    {cols.map((col, idx) => (
                      <Table.Column key={col.key} id={String(col.key)} isRowHeader={idx === 0}>
                        <strong style={{ fontSize: 'var(--font-size-sm, 12px)', color: 'var(--text-secondary)' }}>
                          {col.title}
                        </strong>
                      </Table.Column>
                    ))}
                  </Table.Header>
                  <Table.Body>
                    {pageData.map((row, rowIdx) => {
                      const rowKeyVal = row[typeof rowKey === 'function' ? rowKey(row) : rowKey];
                      const rowId = rowKeyVal != null ? String(rowKeyVal) : String(rowIdx);
                      return (
                        <Table.Row
                          key={rowId}
                          id={rowId}
                          onClick={onRow ? () => onRow(row, rowIdx) : undefined}
                          style={onRow ? { cursor: 'pointer' } : undefined}
                        >
                          {cols.map((col) => {
                            const raw = row[col.dataIndex];
                            const cellContent = col.render ? col.render(raw, row, rowIdx) : raw;
                            return (
                              <Table.Cell key={col.key}>
                                {cellContent == null ? '-' : cellContent}
                              </Table.Cell>
                            );
                          })}
                        </Table.Row>
                      );
                    })}
                  </Table.Body>
                </Table.Content>
              </Table.ScrollContainer>
            </Table>

            {pagination && totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', padding: 'var(--space-sm, 8px) 0' }}>
                <Pagination>
                  <Pagination.Content>
                    <Pagination.Item>
                      <Pagination.Previous
                        isDisabled={page <= 1}
                        onPress={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        {t("上一页")}
                      </Pagination.Previous>
                    </Pagination.Item>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <Pagination.Item key={n}>
                        <Pagination.Link
                          isActive={n === page}
                          onPress={() => setPage(n)}
                        >
                          {n}
                        </Pagination.Link>
                      </Pagination.Item>
                    ))}
                    <Pagination.Item>
                      <Pagination.Next
                        isDisabled={page >= totalPages}
                        onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                      >
                        {t("下一页")}
                      </Pagination.Next>
                    </Pagination.Item>
                  </Pagination.Content>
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
