/**
 * ==================== Home 首页降级测试（C11） ====================
 * 覆盖 getDashboardOverview 的 Promise.allSettled 降级语义：
 * 单个子调用失败时另一侧仍能正常渲染，而非整体 reject。
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
});

describe('Home getDashboardOverview degradation', () => {
    it('should return partial data when quota succeeds and balance fails', async () => {
        // Mock request.js HttpPost to return controlled responses
        vi.doMock('../utils/request', () => {
            const mockHttpPost = vi.fn();
            return { default: mockHttpPost, BaseUrl: {}, HttpPostBlob: () => {} };
        });

        const apis = await import('../utils/apis');
        const mockHttp = await import('../utils/request');

        // getTenantQuotaUsage (call 1) → success
        mockHttp.default.mockResolvedValueOnce({
            data: { code: 200, data: [
                { resource: 'sms', used: 10, limit: 100, unlimited: false }
            ] }
        });
        // getTenantBalance (call 2) → failure
        mockHttp.default.mockResolvedValueOnce({
            data: { code: 500, data: null }
        });

        const result = await apis.default.getDashboardOverview();
        expect(result).toBeDefined();
        expect(result.quota).toEqual([
            { resource: 'sms', used: 10, limit: 100, unlimited: false }
        ]);
        expect(result.balance).toBeNull();
    });

    it('should return null for both sides when all sub-calls fail', async () => {
        vi.doMock('../utils/request', () => {
            const mockHttpPost = vi.fn();
            return { default: mockHttpPost, BaseUrl: {}, HttpPostBlob: () => {} };
        });

        const apis = await import('../utils/apis');
        const mockHttp = await import('../utils/request');

        mockHttp.default.mockResolvedValueOnce({ data: { code: 500, data: null } });
        mockHttp.default.mockResolvedValueOnce({ data: { code: 500, data: null } });

        const result = await apis.default.getDashboardOverview();
        expect(result).toBeDefined();
        expect(result.quota).toBeNull();
        expect(result.balance).toBeNull();
    });

    it('should handle Promise rejection (network error) gracefully for one side', async () => {
        vi.doMock('../utils/request', () => {
            const mockHttpPost = vi.fn();
            return { default: mockHttpPost, BaseUrl: {}, HttpPostBlob: () => {} };
        });

        const apis = await import('../utils/apis');
        const mockHttp = await import('../utils/request');

        // quota rejects (network error)
        mockHttp.default.mockRejectedValueOnce(new Error('network error'));
        // balance succeeds
        mockHttp.default.mockResolvedValueOnce({ data: { code: 200, data: [] } });

        const result = await apis.default.getDashboardOverview();
        expect(result).toBeDefined();
        expect(result.quota).toBeNull();
        expect(result.balance).toEqual([]);
    });

    it('should return full data when both sub-calls succeed', async () => {
        vi.doMock('../utils/request', () => {
            const mockHttpPost = vi.fn();
            return { default: mockHttpPost, BaseUrl: {}, HttpPostBlob: () => {} };
        });

        const apis = await import('../utils/apis');
        const mockHttp = await import('../utils/request');

        mockHttp.default.mockResolvedValueOnce({
            data: { code: 200, data: [{ resource: 'email', used: 5, limit: 50, unlimited: false }] }
        });
        mockHttp.default.mockResolvedValueOnce({
            data: { code: 200, data: { tenantId: 1, balance: 99.5, resources: [] } }
        });

        const result = await apis.default.getDashboardOverview();
        expect(result.quota).toEqual([{ resource: 'email', used: 5, limit: 50, unlimited: false }]);
        expect(result.balance).toEqual({ tenantId: 1, balance: 99.5, resources: [] });
    });
});
