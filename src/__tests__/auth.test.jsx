import { describe, it, expect, beforeEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { render, waitFor } from '@testing-library/react';
import { AuthProvider, useAuth } from '../lib/auth';

function Probe() {
  var auth = useAuth();
  return React.createElement('span', { 'data-testid': 'auth' }, auth && auth.isAuthed ? 'authed' : 'guest');
}

describe('AuthProvider SSR-safe 初始状态', () => {
  beforeEach(function () {
    localStorage.clear();
  });

  it('服务端渲染首屏固定为未登录（不读 localStorage）', () => {
    localStorage.setItem('appToken', 'fake-token');
    var html = renderToStaticMarkup(React.createElement(AuthProvider, null, React.createElement(Probe)));
    expect(html).toContain('guest');
  });

  it('客户端挂载后再从 localStorage 恢复登录态', async () => {
    localStorage.setItem('appToken', 'fake-token');
    var utils = render(React.createElement(AuthProvider, null, React.createElement(Probe)));
    await waitFor(function () {
      expect(utils.getByTestId('auth').textContent).toBe('authed');
    });
  });
});
