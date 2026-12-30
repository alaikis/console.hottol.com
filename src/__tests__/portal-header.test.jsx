import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, TenantProvider } from '../lib/auth';
import { PortalHeader } from '../components/PortalHeader';

function LinkMock(props) {
  return React.createElement('a', Object.assign({ href: props.href }, props), props.children);
}
vi.mock('next/navigation', function () {
  return {
    useRouter: function () { return { push: vi.fn(), refresh: vi.fn() }; },
    usePathname: function () { return '/'; },
    useSearchParams: function () { return new URLSearchParams(); },
    useParams: function () { return {}; },
  };
});
vi.mock('next/link', function () {
  return { default: LinkMock, Link: LinkMock };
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

describe('PortalHeader（租户切换 + 用户中心右上角分组 + 用户菜单 Dropdown）', () => {
  beforeEach(function () {
    localStorage.clear();
  });

  // HeroUI Dropdown 在 jsdom 下多个实例连续 mount 会有残留状态，显式 cleanup 隔离每个 test
  afterEach(function () {
    cleanup();
  });

  it('登录后渲染租户切换与用户菜单 Dropdown，不抛 collection 错误', async function () {
    localStorage.setItem('appToken', 'fake-token');
    localStorage.setItem('currentTenantId', '1');
    var utils = wrap(React.createElement(PortalHeader));
    await waitFor(function () {
      expect(utils.queryByLabelText('切换租户')).toBeTruthy();
    }, { timeout: 4000 });
    expect(utils.container.textContent).toContain('默认租户');
  });

  it('不再渲染「管理区」入口', async function () {
    localStorage.setItem('appToken', 'fake-token');
    localStorage.setItem('currentTenantId', '1');
    var utils = wrap(React.createElement(PortalHeader));
    await waitFor(function () {
      expect(utils.queryByLabelText('财务')).toBeTruthy();
    }, { timeout: 4000 });
    expect(utils.queryByLabelText('管理区')).toBeNull();
  });

  it('渲染财务/团队/个人 3 个用户中心 icon 按钮', async function () {
    localStorage.setItem('appToken', 'fake-token');
    localStorage.setItem('currentTenantId', '1');
    var utils = wrap(React.createElement(PortalHeader));
    await waitFor(function () {
      expect(utils.queryByLabelText('财务')).toBeTruthy();
    }, { timeout: 4000 });
    expect(utils.queryByLabelText('财务')).toBeTruthy();
    expect(utils.queryByLabelText('团队')).toBeTruthy();
    expect(utils.queryByLabelText('个人')).toBeTruthy();
    // 真实断言 3 个用户中心 icon trigger 渲染了 lucide icon（svg），且 aria-label 与分组名一致；
    // USER_GROUP_ICONS 映射退化时兜底 Globe 会让三个 svg 完全相同，故再断言三者互不相同
    var groupBtns = utils.container.querySelectorAll('.portal-user-group-btn');
    expect(groupBtns).toHaveLength(3);
    var labels = ['财务', '团队', '个人'];
    var svgHtml = [];
    groupBtns.forEach(function (btn, i) {
      expect(btn.querySelector('svg')).not.toBeNull();
      expect(btn.getAttribute('aria-label')).toBe(labels[i]);
      svgHtml.push(btn.querySelector('svg').outerHTML);
    });
    expect(new Set(svgHtml).size).toBe(3);
  });
});
