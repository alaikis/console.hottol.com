import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';

// mock v1 request 模块：graph/slide 返回素材，graph/slide/verify 按 userX 与 gapX 误差判定 valid
const mockHttpPost = vi.fn();
vi.mock('../utils/request', () => ({
  default: (url, params) => mockHttpPost(url, params),
}));

import SlideCaptcha from '../components/Verify/SlideCaptcha';

beforeEach(() => {
  mockHttpPost.mockReset();
});

function mockRefs(container) {
  var track = container.querySelector('.slide-captcha-track');
  var slider = container.querySelector('.slide-captcha-slider');
  if (track) Object.defineProperty(track, 'offsetWidth', { value: 300, configurable: true });
  if (slider) Object.defineProperty(slider, 'offsetWidth', { value: 40, configurable: true });
  return { track, slider };
}

// mock 后端两端点：/graph/slide 返回固定缺口 gapX=150；/graph/slide/verify 按 userX 误差判定
function mockBackend() {
  mockHttpPost.mockImplementation(function (url, params) {
    if (url === 'graph/slide') {
      return Promise.resolve({
        data: {
          code: 200,
          data: { captchaId: 'c1', bg: 'data:image/png;base64,BG', piece: 'data:image/png;base64,PC', gapX: 150, gapY: 30 },
        },
      });
    }
    if (url === 'graph/slide/verify') {
      var userX = params.userX;
      var diff = Math.abs(userX - 150);
      var valid = diff <= 12;
      return Promise.resolve({ data: { code: 200, data: { valid: valid } } });
    }
    return Promise.resolve({ data: { code: 200, data: null } });
  });
}

describe('SlideCaptcha（I-5 接后端核验）', () => {
  test('挂载后调用 graph/slide 拉取拼图素材', async () => {
    mockBackend();
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    await waitFor(function () {
      expect(mockHttpPost).toHaveBeenCalledWith('graph/slide', {});
    });
  });

  test('拖到 userX≈gapX 时 graph/slide/verify 返回 valid → onVerify(true)', async () => {
    mockBackend();
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    // 等待拼图素材加载完成（loading=false）后才能拖动
    await waitFor(function () {
      var piece = container.querySelector('.slide-captcha-piece');
      expect(piece).not.toBeNull();
    });
    var slider = container.querySelector('.slide-captcha-slider');
    // 轨道宽 300、滑块 40，maxMove=260；拖到 130 时 userX = 130/260*300 ≈ 150 = gapX
    fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(slider, { clientX: 130, clientY: 0 });
    fireEvent.mouseUp(slider, { clientX: 130, clientY: 0 });
    await waitFor(function () {
      expect(mockHttpPost).toHaveBeenCalledWith('graph/slide/verify', expect.objectContaining({ userX: 150 }));
    });
    await waitFor(function () {
      expect(onVerify).toHaveBeenCalledWith(true);
    });
  });

  test('拖到 userX 远离 gapX 时 verify 返回 !valid → onVerify(false) 并刷新拼图', async () => {
    mockBackend();
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    await waitFor(function () {
      var piece = container.querySelector('.slide-captcha-piece');
      expect(piece).not.toBeNull();
    });
    var slider = container.querySelector('.slide-captcha-slider');
    // 拖到 20 → userX ≈ 23，远离 gapX=150
    fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(slider, { clientX: 20, clientY: 0 });
    fireEvent.mouseUp(slider, { clientX: 20, clientY: 0 });
    await waitFor(function () {
      expect(onVerify).toHaveBeenCalledWith(false);
    });
    // 失败后应重新拉取拼图（graph/slide 被再次调用）
    var slideCalls = mockHttpPost.mock.calls.filter(function (c) { return c[0] === 'graph/slide'; }).length;
    expect(slideCalls).toBeGreaterThanOrEqual(2);
  });
});
