import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { unwrapQueryResult, useQuery } from '../lib/query';

function makeWrapper() {
  var client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }) {
    return React.createElement(QueryClientProvider, { client: client }, children);
  };
}

describe('query 适配层（AxiosResponse 统一解包）', () => {
  it('unwrapQueryResult 解包 AxiosResponse 到响应体', () => {
    var body = { code: 200, data: { total: 1, data: [{ id: 1 }] } };
    var axiosLike = { data: body, status: 200, headers: {}, config: {}, request: {} };
    expect(unwrapQueryResult(axiosLike)).toBe(body);
  });

  it('unwrapQueryResult 对非 AxiosResponse 原样返回', () => {
    var overview = { quota: [{ resource: 'sms' }], balance: { balance: 1 } };
    expect(unwrapQueryResult(overview)).toBe(overview);
    expect(unwrapQueryResult(null)).toBeNull();
  });

  it('useQuery 的 query.data 为响应体，页面 .data.data.data 可按分页结构读取数组', async () => {
    var axiosLike = {
      data: { code: 200, data: { total: 1, data: [{ id: 7 }] } },
      status: 200,
      headers: {},
      config: {},
    };
    var { result } = renderHook(
      function () {
        return useQuery({ queryKey: ['unwrap-test'], queryFn: function () { return Promise.resolve(axiosLike); } });
      },
      { wrapper: makeWrapper() }
    );
    await waitFor(function () { expect(result.current.isSuccess).toBe(true); });
    expect(result.current.data.data.data).toEqual([{ id: 7 }]);
    expect(result.current.data.data.total).toBe(1);
  });

  it('useQuery 不解包 getDashboardOverview 这类普通对象', async () => {
    var overview = { quota: [{ resource: 'sms' }], balance: { balance: 2 } };
    var { result } = renderHook(
      function () {
        return useQuery({ queryKey: ['overview-test'], queryFn: function () { return Promise.resolve(overview); } });
      },
      { wrapper: makeWrapper() }
    );
    await waitFor(function () { expect(result.current.isSuccess).toBe(true); });
    expect(result.current.data).toEqual(overview);
  });
});
