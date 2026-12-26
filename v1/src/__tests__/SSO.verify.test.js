import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, fireEvent, waitFor } from '@testing-library/react';
import * as requestModule from '../utils/request';
import SSO from '../pages/SSO';

if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = vi.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    }));
}

vi.mock('../components/Verify/SlideCaptcha', () => ({
    default: ({ onVerify }) => (
        <div data-testid="slide-captcha">
            <button onClick={() => onVerify(true)}>Verify</button>
        </div>
    ),
}));

var originalLocation = window.location;

describe('SSO verify_type', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.spyOn(requestModule, 'default').mockClear();
        vi.spyOn(requestModule, 'clearSsoRedirectGuard').mockClear();
    });

    function setLocation(search) {
        Object.defineProperty(window, 'location', {
            value: {
                ...originalLocation,
                search: search,
                href: 'http://localhost/sso' + search,
                pathname: '/sso',
                replace: vi.fn(),
            },
            writable: true,
        });
    }

    test('verify_type = "none" directly calls handleExchange', async () => {
        setLocation('?code=testcode&verify_type=none');
        var mockPost = vi.fn().mockResolvedValue({ data: { code: 200, data: 'fake-token' } });
        vi.spyOn(requestModule, 'default').mockImplementation(mockPost);
        render(<SSO />);
        await waitFor(() => {
            expect(mockPost).toHaveBeenCalledWith('graph/exchangetoken', { code: 'testcode' });
        }, { timeout: 3000 });
    });

    test('verify_type = "slide" renders SlideCaptcha and calls handleExchange on success', async () => {
        setLocation('?code=testcode&verify_type=slide');
        var mockPost = vi.fn().mockResolvedValue({ data: { code: 200, data: 'fake-token' } });
        vi.spyOn(requestModule, 'default').mockImplementation(mockPost);
        var { container, getByTestId } = render(<SSO />);
        await waitFor(() => {
            expect(container.querySelector('[data-testid="slide-captcha"]')).not.toBeNull();
        });
        fireEvent.click(getByTestId('slide-captcha').querySelector('button'));
        await waitFor(() => {
            expect(mockPost).toHaveBeenCalledWith('graph/exchangetoken', { code: 'testcode' });
        }, { timeout: 3000 });
    });

    test('verify_type = "captcha" renders captcha input', async () => {
        setLocation('?code=testcode&verify_type=captcha');
        var { container } = render(<SSO />);
        await waitFor(() => {
            var input = container.querySelector('input[placeholder="请输入图形验证码"]');
            expect(input).not.toBeNull();
        });
    });
});
