import { describe, test, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';

const mockMotionDiv = (props) => {
    const { animate, whileHover, whileTap, transition, children, ...rest } = props;
    return React.createElement('div', {
        ...rest,
        'data-testid': 'metric-card',
        'data-animate': animate ? JSON.stringify(animate) : undefined,
        'data-while-hover': whileHover ? JSON.stringify(whileHover) : undefined,
        'data-while-tap': whileTap ? JSON.stringify(whileTap) : undefined,
        'data-transition': transition ? JSON.stringify(transition) : undefined,
    }, children);
};

if (typeof window !== 'undefined') {
    window.matchMedia = window.matchMedia || vi.fn().mockImplementation((query) => ({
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

vi.mock('framer-motion', () => {
    const createMockMotion = () => {
        const motionElements = {};
        return new Proxy(motionElements, {
            get: (_target, tag) => {
                if (!motionElements[tag]) {
                    motionElements[tag] = mockMotionDiv;
                }
                return motionElements[tag];
            }
        });
    };

    return {
        motion: createMockMotion(),
        useAnimation: () => ({
            start: vi.fn(),
            stop: vi.fn(),
        }),
        AnimatePresence: ({ children }) => children,
    };
});

vi.mock('../utils/request', () => ({
    default: vi.fn(() => Promise.resolve({ data: { code: 200, data: [] } })),
    BaseUrl: {},
    HttpPostBlob: () => {},
    clearSsoRedirectGuard: vi.fn(),
}));

vi.mock('../utils/ssoConfig', () => ({
    appendSsoCode: (url) => url,
    SSO_CONFIG: { CALLBACK_URL: '/sso', GRAPH_URL: 'http://localhost/graph' },
}));

vi.mock('../utils/apis', () => ({
    default: {
        getDashboardOverview: () => Promise.resolve({ quota: null, balance: null }),
        reportTemplateList: () => Promise.resolve({ data: { data: { total: 0 } } }),
        reportRecordList: () => Promise.resolve({ data: { data: { total: 0 } } }),
    },
}));

import Home from '../pages/Home';

describe('Home metric cards - framer-motion', () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem('appToken', 'fake-token');
        localStorage.setItem('currentTenantId', '1');
    });

    test('metric cards render with motion.div and have whileHover, whileTap, animate, and transition props', async () => {
        render(<Home />);

        await waitFor(() => {
            expect(screen.queryAllByTestId('metric-card').length).toBeGreaterThan(0);
        }, { timeout: 5000 });

        const metricCards = screen.getAllByTestId('metric-card');
        expect(metricCards.length).toBeGreaterThan(0);

        const firstCard = metricCards[0];
        const whileHover = JSON.parse(firstCard.getAttribute('data-while-hover'));
        expect(whileHover.scale).toBe(1.02);
        expect(whileHover.y).toBe(-4);
        expect(whileHover.boxShadow).toBe('0 4px 16px rgba(0,0,0,0.1)');

        const whileTap = JSON.parse(firstCard.getAttribute('data-while-tap'));
        expect(whileTap.scale).toBe(0.98);

        const animate = JSON.parse(firstCard.getAttribute('data-animate'));
        expect(animate.scale).toEqual([1, 1.01, 1]);

        const transition = JSON.parse(firstCard.getAttribute('data-transition'));
        expect(transition.scale).toMatchObject({ duration: 3, ease: 'easeInOut' });
        expect(transition.type).toBe('spring');
        expect(transition.stiffness).toBe(400);
        expect(transition.damping).toBe(17);
    });
});
