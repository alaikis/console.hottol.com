import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import { DataGrid } from '../components/DataGrid';

describe('DataGrid（HeroUI v3 Table 复合结构）', () => {
  it('渲染列与行数据，不抛 collection 错误', () => {
    var columns = [
      { key: 'id', title: 'ID' },
      { key: 'name', title: '名称' },
    ];
    var data = [
      { id: 1, name: '短信应用 A' },
      { id: 2, name: '短信应用 B' },
    ];
    var utils = render(
      React.createElement(DataGrid, { dataSource: data, columns: columns, pagination: false })
    );
    expect(utils.container.textContent).toContain('短信应用 A');
    expect(utils.container.textContent).toContain('短信应用 B');
    expect(utils.container.textContent).toContain('名称');
  });

  it('重复列 key（如两个 port 列）自动生成唯一列 key，单元格数量与列数匹配', () => {
    var columns = [
      { key: 'id', title: 'ID' },
      { key: 'port', title: '转发协议', render: function (v, row) { return row.type; } },
      { key: 'port', title: '对外端口' },
    ];
    var utils = render(
      React.createElement(DataGrid, {
        dataSource: [{ id: 1, type: 'tcp', port: 8080 }],
        columns: columns,
        pagination: false,
      })
    );
    expect(utils.container.textContent).toContain('tcp');
    expect(utils.container.textContent).toContain('8080');
    expect(utils.container.querySelectorAll('[role="columnheader"]').length).toBe(3);
    expect(utils.container.querySelectorAll('td').length).toBe(3);
  });
});
