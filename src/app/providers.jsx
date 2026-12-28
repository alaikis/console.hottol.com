'use client';

// providers.jsx — 根 Provider 栈
// HeroUI(I18n+Toast) + React Query + Auth + Tenant + Laker I18n
// HeroUI 3.2.9 无顶层 HeroUIProvider：I18nProvider + ToastProvider 组合
// Laker i18n：I18nProvider（接 src/lib/i18n 的 useT/setLocale/getLocale）
import { useState, useEffect, Suspense } from 'react';
import { I18nProvider as HeroI18n, ToastProvider } from '@heroui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, TenantProvider } from '@/lib/auth';
import { initI18n, useT, setLocale, getLocale } from '@/lib/i18n/i18n';
import { createContext, useContext } from 'react';

// 首屏骨架：Suspense 挂起时显示（替代 null 兜底——fallback=null 会在 Provider 栈内任一
// 挂起源（HeroUI I18n / Laker initI18n / React Query）触发时吞掉整棵路由 children 子树，
// 导致 console.hottol.com/ 首页水合后 body 只剩 <div hidden><!--$--></div> 全白。
function PageSkeleton() {
  return (
    <div
      style={{
        padding: 'var(--space-lg, 24px)',
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-md, 16px)',
      }}
    >
      <div
        style={{
          height: 24,
          width: 240,
          borderRadius: 4,
          background: 'var(--bg-tertiary, #f2f2f2)',
          animation: 'pulse 1.2s ease-in-out infinite',
        }}
      />
      <div
        style={{
          height: 16,
          width: 480,
          maxWidth: '80%',
          borderRadius: 4,
          background: 'var(--bg-tertiary, #f2f2f2)',
          animation: 'pulse 1.2s ease-in-out infinite',
        }}
      />
      <div
        style={{
          height: 200,
          borderRadius: 8,
          background: 'var(--bg-tertiary, #f5f5f5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-tertiary, #737373)',
          fontSize: 13,
        }}
      >
        加载中…
      </div>
    </div>
  );
}

// Laker I18n Context：暴露 t（翻译函数）+ locale/setLocale
var LakerI18nContext = createContext(null);

export function useLakerI18n() {
  return useContext(LakerI18nContext);
}

function LakerI18nProvider({ children }) {
  var t = useT();
  var [locale, setLocaleState] = useState('en_US');
  useEffect(function () {
    initI18n();
    setLocaleState(getLocale());
  }, []);
  var value = {
    t: t,
    locale: locale,
    setLocale: function (l) {
      var p = setLocale(l);
      if (p && p.then) {
        p.then(function () { setLocaleState(l); });
      } else {
        setLocaleState(l);
      }
    },
  };
  return <LakerI18nContext.Provider value={value}>{children}</LakerI18nContext.Provider>;
}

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
              <LakerI18nProvider>
                <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
              </LakerI18nProvider>
            </TenantProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ToastProvider>
    </HeroI18n>
  );
}
