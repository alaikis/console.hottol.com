import { describe, test, expect, vi } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import SlideCaptcha from '../components/Verify/SlideCaptcha';

describe('SlideCaptcha', () => {
  function mockRefs(container) {
    const track = container.querySelector('.slide-captcha-track');
    const slider = container.querySelector('.slide-captcha-slider');
    if (track) Object.defineProperty(track, 'offsetWidth', { value: 300, configurable: true });
    if (slider) Object.defineProperty(slider, 'offsetWidth', { value: 40, configurable: true });
    return { track, slider };
  }

  test('renders track and slider', () => {
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    expect(container.querySelector('.slide-captcha-track')).not.toBeNull();
    expect(container.querySelector('.slide-captcha-slider')).not.toBeNull();
  });

  test('calls onVerify(true) when dragged past threshold', () => {
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    var slider = container.querySelector('.slide-captcha-slider');

    fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(slider, { clientX: 250, clientY: 0 });
    fireEvent.mouseUp(slider, { clientX: 250, clientY: 0 });

    expect(onVerify).toHaveBeenCalledWith(true);
  });

  test('calls onVerify(false) when not dragged past threshold', () => {
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    var slider = container.querySelector('.slide-captcha-slider');

    fireEvent.mouseDown(slider, { clientX: 0, clientY: 0 });
    fireEvent.mouseMove(slider, { clientX: 100, clientY: 0 });
    fireEvent.mouseUp(slider, { clientX: 100, clientY: 0 });

    expect(onVerify).toHaveBeenCalledWith(false);
  });

  test('supports touch events', () => {
    var onVerify = vi.fn();
    var { container } = render(<SlideCaptcha onVerify={onVerify} />);
    mockRefs(container);
    var slider = container.querySelector('.slide-captcha-slider');

    fireEvent.touchStart(slider, { touches: [{ clientX: 0, clientY: 0 }] });
    fireEvent.touchMove(slider, { touches: [{ clientX: 250, clientY: 0 }] });
    fireEvent.touchEnd(slider);

    expect(onVerify).toHaveBeenCalledWith(true);
  });
});
