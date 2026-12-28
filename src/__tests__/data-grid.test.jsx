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
});
