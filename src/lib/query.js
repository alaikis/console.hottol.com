'use client';

// query.js — React Query 适配层
// HttpPost/AdminPost 返回 AxiosResponse（{ data: 响应体, status, headers, config }），
// 页面查询按响应体结构读取（query.data.data/data.data.data），因此 useQuery 统一解包一层到响应体。
// 非 AxiosResponse（如 getDashboardOverview 返回的 { quota, balance }）原样返回。
import { useQuery as useRawQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export function unwrapQueryResult(result) {
  if (
    result &&
    typeof result === 'object' &&
    result.data !== undefined &&
    (result.status !== undefined ||
      result.headers !== undefined ||
      result.config !== undefined ||
      result.request !== undefined)
  ) {
    return result.data;
  }
  return result;
}

export function useQuery(options, ...rest) {
  var hasQueryFn = !!options && typeof options.queryFn === 'function';
  var originalQueryFn = hasQueryFn ? options.queryFn : null;
  var wrappedOptions = hasQueryFn
    ? Object.assign({}, options, {
        queryFn: function (context) {
          return Promise.resolve(originalQueryFn(context)).then(unwrapQueryResult);
        },
      })
    : options;
  return useRawQuery(wrappedOptions, ...rest);
}

export { useMutation, useQueryClient };
