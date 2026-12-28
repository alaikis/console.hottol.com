import { describe, it, expect } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';
import DeveloperPlatformPage from '../../app/(portal)/(grant)/developer/page';

describe('开放平台 · 开发者中心页', () => {
  it('渲染能力目录、接入端点与快速开始示例', () => {
    var utils = render(React.createElement(DeveloperPlatformPage));
    var text = utils.container.textContent;
    expect(text).toContain('开放平台 · 开发者中心');
    expect(text).toContain('https://api.hottol.com/iam');
    expect(text).toContain('https://api.hottol.com/op');
    expect(text).toContain('统一授权');
    expect(text).toContain('通信服务');
    expect(text).toContain('安全网络');
    expect(text).toContain('快速开始');
    expect(text).toContain('HottolSDK.Client');
    expect(utils.container.querySelector('a[href="/sdk/hottol-open-sdk.js"]')).toBeTruthy();
    expect(utils.container.querySelector('a[href="/openapi/hottol-openapi.json"]')).toBeTruthy();
  });
});
