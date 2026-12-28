import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PortalSidebar } from '../components/PortalSidebar';

vi.mock('next/navigation', function () {
  return { usePathname: function () { return '/'; } };
});
vi.mock('next/link', function () {
  return { default: function Link(props) { return React.createElement('a', { href: props.href, onClick: props.onClick }, props.children); } };
});
vi.mock('@/lib/usePortalMenu', function () {
  return {
    usePortalMenu: function () {
      return {
        menuList: [],
        groups: [
          { key: 'overview', label: '概览', children: [{ key: 'home', label: '工作台', href: '/' }] },
          {
            key: 'grp-消息中心',
            label: '消息中心',
            children: [
              {
                key: 'm-1',
                label: '短信服务',
                href: '',
                children: [
                  { key: 'm-11', label: '短信签名', href: '/devops/sms/sign' },
                  { key: 'm-12', label: '短信模板', href: '/devops/sms/template' },
                ],
              },
            ],
          },
        ],
        isLoading: false,
        isError: false,
      };
    },
  };
});
function wrap(node) {
  var client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(React.createElement(QueryClientProvider, { client: client }, node));
}

describe('PortalSidebar（折叠 + 嵌套树 + popup 子菜单）', () => {
  beforeEach(function () {
    localStorage.clear();
  });

  it('展开态渲染多级嵌套菜单，折叠后展示图标栏并可弹出 popup 子菜单', async function () {
    var utils = wrap(React.createElement(PortalSidebar));
    expect(utils.container.textContent).toContain('短信服务');
    expect(utils.container.textContent).toContain('短信签名');

    fireEvent.click(utils.getByLabelText('折叠侧边栏'));
    await waitFor(function () {
      expect(utils.container.querySelector('.portal-sidebar.is-collapsed')).toBeTruthy();
    });
    expect(utils.getByLabelText('展开侧边栏')).toBeTruthy();
    expect(utils.container.textContent).not.toContain('短信签名');

    var railBtn = utils.getByLabelText('消息中心');
    expect(railBtn.querySelector('.portal-rail-mark svg')).toBeTruthy();
    fireEvent.focus(railBtn);
    await waitFor(function () {
      expect(utils.container.querySelector('.portal-flyout')).toBeTruthy();
    });
    // 第一层 popup 仅展示根节点「短信服务」，不内联展开子菜单
    expect(utils.container.querySelector('.portal-flyout').textContent).toContain('短信服务');
    expect(utils.container.querySelector('.portal-flyout .portal-nav-children')).toBeNull();
    expect(utils.container.querySelector('.portal-flyout-sub')).toBeNull();

    // hover/聚焦「短信服务」弹出第二层级联 popup
    var parentRow = utils.container.querySelector('.portal-flyout-row');
    expect(parentRow).toBeTruthy();
    fireEvent.focus(parentRow);
    await waitFor(function () {
      expect(utils.container.querySelector('.portal-flyout-sub')).toBeTruthy();
    });
    expect(utils.container.querySelector('.portal-flyout-sub').textContent).toContain('短信签名');
    expect(utils.container.querySelector('.portal-flyout-sub').textContent).toContain('短信模板');
    expect(utils.container.querySelector('.portal-flyout-sub .portal-nav-children')).toBeNull();

    fireEvent.click(utils.getByLabelText('展开侧边栏'));
    await waitFor(function () {
      expect(utils.container.querySelector('.portal-sidebar.is-collapsed')).toBeNull();
    });
    expect(utils.container.textContent).toContain('短信服务');
  });
});
