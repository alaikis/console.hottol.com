'use client';

// providers.jsx — 根 Provider 栈
// HeroUI(I18n+Toast) + React Query + Auth + Tenant
// HeroUI 3.2.9 无顶层 HeroUIProvider：I18nProvider + ToastProvider 组合
import { useState, Suspense } from 'react';
import { I18nProvider as HeroI18n, ToastProvider } from '@heroui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, TenantProvider } from '@/lib/auth';

export function Providers({ children }) {
  // QueryClient：staleTime 30s + retry 1 + 不自动 refetch（管理控制台）
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30 * 1000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <HeroI18n>
      <ToastProvider maxVisible={4} placement="bottom-right">
        <QueryClientProvider client={client}>
          <AuthProvider>
            <TenantProvider>
              <Suspense fallback={null}>{children}</Suspense>
            </TenantProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ToastProvider>
    </HeroI18n>
  );
}
