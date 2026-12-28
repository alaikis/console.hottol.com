'use client';

// providers.jsx — 根 Provider 栈
// HeroUI I18n + React Query + Auth + Tenant + Laker I18n
// 注意：移除 HeroUI 3.2.9 的 ToastProvider —— 其内部 ToastRegion 经 react-aria 的
// useLandmarkManager 在挂载时 document.dispatchEvent(new Event(...))，与 React 19.2.8
// 并发渲染 + react-aria 3.54 的 Event 构造不兼容，抛 TypeError(parameter 1 is not of
// type 'Event') 导致整棵 Providers 子树（含 Home 页）未渲染，首页空白且不触发 SSO 跳转。
// toast 改用 @heroui/react 顶层命令式 toast()（无需 Provider 上下文，已验证可工作）。
import { useState, useEffect, Suspense } from 'react';
import { I18nProvider as HeroI18n } from '@heroui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, TenantProvider } from '@/lib/auth';
import { initI18n, useT, setLocale, getLocale, getLanguages, followBrowser, subscribe, t } from '@/lib/i18n/i18n';
import { startDomTranslator } from '@/lib/i18n/domTranslator';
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
        {t('加载中…')}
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
  var [locale, setLocaleState] = useState('en');
  var [languages, setLanguagesState] = useState([]);
  useEffect(function () {
    var mounted = true;
    var stopTranslator = startDomTranslator();
    var unsub = subscribe(function () {
      if (!mounted) return;
      setLocaleState(getLocale());
      var langs = getLanguages();
      if (langs && langs.length) setLanguagesState(langs);
    });
    initI18n()
      .then(function (info) {
        if (!mounted || !info) return;
        setLocaleState(info.locale || getLocale());
        setLanguagesState(info.languages || getLanguages());
      })
      .catch(function () {
        if (mounted) setLocaleState(getLocale());
      });
    return function () {
      mounted = false;
      unsub();
      stopTranslator();
    };
  }, []);
  var value = {
    t: t,
    locale: locale,
    languages: languages,
    setLocale: function (l) {
      var p = setLocale(l, 'user');
      if (p && p.then) {
        p.then(function () {
          setLocaleState(getLocale());
          var langs = getLanguages();
          if (langs && langs.length) setLanguagesState(langs);
        });
      } else {
        setLocaleState(getLocale());
      }
    },
    followBrowser: function () {
      var p = followBrowser();
      if (p && p.then) {
        p.then(function () { setLocaleState(getLocale()); });
      } else {
        setLocaleState(getLocale());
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
      <QueryClientProvider client={client}>
        <AuthProvider>
          <TenantProvider>
            <LakerI18nProvider>
              <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
            </LakerI18nProvider>
          </TenantProvider>
        </AuthProvider>
      </QueryClientProvider>
    </HeroI18n>
  );
}
