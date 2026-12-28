import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, TenantProvider } from '../lib/auth';
import { PortalHeader } from '../components/PortalHeader';

vi.mock('next/navigation', function () {
  return { useRouter: function () { return { push: vi.fn(), refresh: vi.fn() }; } };
});
vi.mock('next/link', function () {
  return { default: function Link(props) { return React.createElement('a', { href: props.href }, props.children); } };
});
vi.mock('@/lib/apis', function () {
  return {
    default: {
      getTenantList: function () {
        return Promise.resolve({
          data: {
            code: 200,
            data: [
              { id: 1, name: '默认租户', domain: 'default.hottol.com', status: 'active', isDefault: true },
              { id: 2, name: '开发租户', domain: 'dev.hottol.com', status: 'active', isDefault: false },
            ],
          },
          status: 200,
          headers: {},
          config: {},
        });
      },
      switchTenant: function () {
        return Promise.resolve({ data: { code: 200, data: { tenantId: 2 } }, status: 200, headers: {}, config: {} });
      },
    },
  };
});
vi.mock('@/lib/request', function () {
  return {
    default: function HttpPost(url) {
      if (url === 'system/user/current') {
        return Promise.resolve({ data: { code: 200, data: { id: 1, nickName: 'admin', superUser: true } }, status: 200, headers: {}, config: {} });
      }
      return Promise.resolve({ data: { code: 200, data: null }, status: 200, headers: {}, config: {} });
    },
    clearSsoRedirectGuard: function () {},
  };
});

function wrap(node) {
  var client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    React.createElement(
      QueryClientProvider,
      { client: client },
      React.createElement(AuthProvider, null, React.createElement(TenantProvider, null, node))
    )
  );
}

describe('PortalHeader（租户切换 + 用户菜单 Dropdown）', () => {
  beforeEach(function () {
    localStorage.clear();
  });

  it('登录后渲染租户切换与用户菜单 Dropdown，不抛 collection 错误', async function () {
    localStorage.setItem('appToken', 'fake-token');
    localStorage.setItem('currentTenantId', '1');
    var utils = wrap(React.createElement(PortalHeader));
    await waitFor(function () {
      expect(utils.getByLabelText('用户菜单')).toBeTruthy();
      expect(utils.getByLabelText('切换租户')).toBeTruthy();
      expect(utils.getByLabelText('管理区')).toBeTruthy();
    });
    expect(utils.container.textContent).toContain('默认租户');
    fireEvent.click(utils.getByLabelText('管理区'));
    await waitFor(function () {
      expect(document.body.textContent).toContain('组织与成员');
      expect(document.body.textContent).toContain('部门管理');
    });
  });
});
