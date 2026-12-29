import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';

// mock v1 request 模块：graph/slide 返回素材（不含 gapX，仅 gapY），
// graph/slide/verify 按后端真实契约校验 userX 为字符串，再比对 gapX 误差判定 valid。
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

// mock 后端两端点：/graph/slide 不返回 gapX（答案不下发）；/graph/slide/verify 按真实契约校验字符串
function mockBackend(gapX) {
  mockHttpPost.mockImplementation(function (url, params) {
    if (url === 'graph/slide') {
      return Promise.resolve({
        data: {
          code: 200,
          data: { captchaId: 'c1', bg: 'data:image/png;base64,BG', piece: 'data:image/png;base64,PC', gapY: 30 },
        },
      });
    }
    if (url === 'graph/slide/verify') {
      // 后端 SlideVerify 用 params["userX"].(string) 断言，非字符串直接 406「参数不完整」
      if (typeof params.userX !== 'string') {
        return Promise.resolve({ data: { code: 406, msg: '参数不完整' } });
      }
      var userX = parseInt(params.userX, 10);
      var diff = Math.abs(userX - gapX);
      return Promise.resolve({ data: { code: 200, data: { valid: diff <= 12 } } });
    }
    return Promise.resolve({ data: { code: 200, data: null } });
  });
}

describe('SlideCaptcha（I-5 接后端核验）', () => {
  test('挂载后调用 graph/slide 拉取拼图素材；响应不含 gapX，拼图块起点为 0', async () => {
    mockBackend(150);
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    await waitFor(function () {
      expect(mockHttpPost).toHaveBeenCalledWith('graph/slide', {});
    });
    await waitFor(function () {
      expect(container.querySelector('.slide-captcha-piece')).not.toBeNull();
    });
    // 后端响应本身不含 gapX（答案不下发）——mock 构造的响应即契约证据；
    // 组件不依赖 gapX 的真实回归信号是拼图块起点为 0px（随 currentX 移动，而非按 gapX 静态定位）
    var slideCallIdx = mockHttpPost.mock.calls.findIndex(function (c) { return c[0] === 'graph/slide'; });
    var slideResp = await mockHttpPost.mock.results[slideCallIdx].value;
    expect(slideResp.data.data).not.toHaveProperty('gapX');
    expect(container.querySelector('.slide-captcha-piece').style.left).toBe('0px');
  });

  test('拖到 userX=gapX 时以字符串提交 graph/slide/verify → onVerify(true)', async () => {
    mockBackend(150);
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    await waitFor(function () {
      expect(container.querySelector('.slide-captcha-piece')).not.toBeNull();
    });
    var slider = container.querySelector('.slide-captcha-slider');
    // 轨道宽 300、滑块 40；拖动 150 → userX = 150/300*300 = 150 = gapX
    fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(slider, { clientX: 150, clientY: 0 });
    fireEvent.mouseUp(slider, { clientX: 150, clientY: 0 });
    await waitFor(function () {
      expect(mockHttpPost).toHaveBeenCalledWith(
        'graph/slide/verify',
        expect.objectContaining({ userX: '150' }),
      );
    });
    await waitFor(function () {
      expect(onVerify).toHaveBeenCalledWith(true);
    });
  });

  test('拖到 userX 远离 gapX 时 verify 返回 !valid → onVerify(false)，保留失败文案并点击重试', async () => {
    mockBackend(150);
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    await waitFor(function () {
      expect(container.querySelector('.slide-captcha-piece')).not.toBeNull();
    });
    var slider = container.querySelector('.slide-captcha-slider');
    // 拖动 20 → userX = 20，远离 gapX=150
    fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(slider, { clientX: 20, clientY: 0 });
    fireEvent.mouseUp(slider, { clientX: 20, clientY: 0 });
    await waitFor(function () {
      expect(onVerify).toHaveBeenCalledWith(false);
    });
    // 失败后保留失败文案（不再立即 loadSlide 覆盖），点击状态文本重新拉取拼图
    expect(container.textContent).toContain('验证失败，点击重试');
    fireEvent.click(container.querySelector('.slide-captcha-status'));
    await waitFor(function () {
      var slideCalls = mockHttpPost.mock.calls.filter(function (c) { return c[0] === 'graph/slide'; }).length;
      expect(slideCalls).toBeGreaterThanOrEqual(2);
    });
  });

  test('只按下未拖动（currentX=0）时不提交核验、不消费 captchaId', async () => {
    mockBackend(150);
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    await waitFor(function () {
      expect(container.querySelector('.slide-captcha-piece')).not.toBeNull();
    });
    var slider = container.querySelector('.slide-captcha-slider');
    // 按下后直接松开，无 mousemove → currentX 保持 0
    fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
    fireEvent.mouseUp(slider, { clientX: 0, clientY: 0 });
    var verifyCalls = mockHttpPost.mock.calls.filter(function (c) { return c[0] === 'graph/slide/verify'; }).length;
    expect(verifyCalls).toBe(0);
    expect(onVerify).not.toHaveBeenCalled();
    // 未消费素材：captchaId 仍在，可继续拖动
    expect(container.querySelector('.slide-captcha-piece')).not.toBeNull();
  });

  test('素材加载失败时禁止拖动且不提交空 captchaId，点击文案可重试', async () => {
    mockHttpPost.mockImplementation(function () {
      return Promise.reject(new Error('network'));
    });
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    await waitFor(function () {
      expect(container.textContent).toContain('拼图加载失败');
    });
    var slider = container.querySelector('.slide-captcha-slider');
    fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(slider, { clientX: 150, clientY: 0 });
    fireEvent.mouseUp(slider, { clientX: 150, clientY: 0 });
    // 未提交 verify，也未调用 onVerify
    var verifyCalls = mockHttpPost.mock.calls.filter(function (c) { return c[0] === 'graph/slide/verify'; }).length;
    expect(verifyCalls).toBe(0);
    expect(onVerify).not.toHaveBeenCalled();
    // 点击失败文案触发重试
    fireEvent.click(container.querySelector('.slide-captcha-status'));
    await waitFor(function () {
      var slideCalls = mockHttpPost.mock.calls.filter(function (c) { return c[0] === 'graph/slide'; }).length;
      expect(slideCalls).toBeGreaterThanOrEqual(2);
    });
  });
});
