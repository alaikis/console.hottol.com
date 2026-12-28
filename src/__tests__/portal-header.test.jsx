import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { AuthProvider } from '../lib/auth';
import { PortalHeader } from '../components/PortalHeader';

vi.mock('next/navigation', function () {
  return { useRouter: function () { return { push: vi.fn() }; } };
});
vi.mock('next/link', function () {
  return { default: function Link(props) { return React.createElement('a', { href: props.href }, props.children); } };
});

describe('PortalHeader 用户菜单（HeroUI v3 Dropdown 组合）', () => {
  beforeEach(function () {
    localStorage.clear();
  });

  it('登录后渲染 Dropdown.Trigger 不抛 collection 错误', async function () {
    localStorage.setItem('appToken', 'fake-token');
    var utils = render(
      React.createElement(AuthProvider, null, React.createElement(PortalHeader))
    );
    await waitFor(function () {
      expect(utils.getByLabelText('用户菜单')).toBeTruthy();
    });
  });
});
