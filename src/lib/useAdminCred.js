'use client';

// useAdminCred — 管理面 AdminPost 凭据状态 hook
// 封装 localStorage hottol_admin_key/secret 检测，供 /manage 域各页在渲染前判断：
//   - hasCred: 凭据已配置（可发起 AdminPost）
//   - missing:  未配置（渲染 AdminCredGuard 引导态，页面不崩溃）
// 对齐 AGENTS.md §6 管理面调用规范：AdminPost 在凭据缺失时返回 isAdminCredentialError，
// 页面据此显示「未配置管理密钥」引导，不崩溃。

import { useState, useEffect } from 'react';
import { AdminPost } from '@/lib/request';

function readCred() {
  if (typeof window === 'undefined') return false;
  var key = localStorage.getItem('hottol_admin_key');
  var secret = localStorage.getItem('hottol_admin_secret');
  return !!(key && secret);
}

export function useAdminCred() {
  var [hasCred, setHasCred] = useState(false);
  useEffect(function () {
    setHasCred(readCred());
  }, []);
  return {
    hasCred: hasCred,
    missing: !hasCred,
    check: AdminPost,
  };
}

export default useAdminCred;
