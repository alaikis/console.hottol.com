import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import HomePage from '../../app/(portal)/page';

vi.mock('next/link', function () {
  return {
    default: function Link(props) { return React.createElement('a', { href: props.href }, props.children); },
  };
});
vi.mock('@/lib/request', function () {
  return {
    default: function HttpPost(url) {
      if (url === 'system/user/current') {
        return Promise.resolve({ data: { code: 200, data: { id: 1, nickName: 'tester', superUser: false } }, status: 200, headers: {}, config: {} });
      }
      if (url === 'system/user/menu/list') {
        return Promise.resolve({
          data: {
            code: 200,
            data: [
              { id: 1, name: '用户中心', top: 0, level: 1, group: '用户中心' },
              { id: 11, name: '用户管理', top: 1, level: 2, group: '用户中心', router: '/user/manage' },
            ],
          },
          status: 200,
          headers: {},
          config: {},
        });
      }
      if (url === 'system/order/list') {
        return Promise.resolve({ data: { code: 200, data: { total: 1, data: [{ id: 1, product_name: '测试商品', amount: 10, fulfill: false }] } }, status: 200, headers: {}, config: {} });
      }
      if (url === 'system/transaction/list') {
        return Promise.resolve({ data: { code: 200, data: { total: 1, data: [{ amount: 5, effected: true }] } }, status: 200, headers: {}, config: {} });
      }
      return Promise.resolve({ data: { code: 200, data: null }, status: 200, headers: {}, config: {} });
    },
    AdminPost: function () { return Promise.resolve({ data: { code: 200, data: null }, status: 200, headers: {}, config: {} }); },
    GWAPI: {},
    HttpPostBlob: function () {},
    getSigure: function () {},
  };
});

describe('Home 查询数据读取（分页/单对象解包）', () => {
  beforeEach(function () {
    vi.clearAllMocks();
  });

  it('渲染不抛 reduce/filter 错误，并展示交易金额与订单统计', async function () {
    var client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    var utils = render(React.createElement(QueryClientProvider, { client: client }, React.createElement(HomePage)));
    await waitFor(function () {
      expect(utils.container.textContent).toContain('测试商品');
    });
    expect(utils.container.textContent).toContain('¥5.00');
    expect(utils.container.textContent).toContain('tester');
    expect(utils.container.textContent).toContain('用户管理');
  });
});
