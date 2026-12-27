/**
 * ==================== Home 棣栭〉闄嶇骇娴嬭瘯锛圕11锛?====================
 * 瑕嗙洊 getDashboardOverview 鐨?Promise.allSettled 闄嶇骇璇箟锛?
 * 鍗曚釜瀛愯皟鐢ㄥけ璐ユ椂鍙︿竴渚т粛鑳芥甯告覆鏌擄紝鑰岄潪鏁翠綋 reject銆?
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

beforeEach(() => {
    vi.resetModules();
    vi.restoreAllMocks();
});

describe('Home getDashboardOverview degradation', () => {
    it('should return partial data when quota succeeds and balance fails', async () => {
        // Mock src/lib/request.js HttpPost to return controlled responses
        vi.doMock('../lib/request', () => {
            const mockHttpPost = vi.fn();
            return { default: mockHttpPost, AdminPost: () => {}, HttpPostBlob: () => {}, BaseUrl: {} };
        });

        const apis = await import('../lib/apis');
        const mockHttp = await import('../lib/request');

        // getTenantQuotaUsage (call 1) 鈫?success
        mockHttp.default.mockResolvedValueOnce({
            data: { code: 200, data: [
                { resource: 'sms', used: 10, limit: 100, unlimited: false }
            ] }
        });
        // getTenantBalance (call 2) 鈫?failure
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
        vi.doMock('../lib/request', () => {
            const mockHttpPost = vi.fn();
            return { default: mockHttpPost, AdminPost: () => {}, HttpPostBlob: () => {}, BaseUrl: {} };
        });

        const apis = await import('../lib/apis');
        const mockHttp = await import('../lib/request');

        mockHttp.default.mockResolvedValueOnce({ data: { code: 500, data: null } });
        mockHttp.default.mockResolvedValueOnce({ data: { code: 500, data: null } });

        const result = await apis.default.getDashboardOverview();
        expect(result).toBeDefined();
        expect(result.quota).toBeNull();
        expect(result.balance).toBeNull();
    });

    it('should handle Promise rejection (network error) gracefully for one side', async () => {
        vi.doMock('../lib/request', () => {
            const mockHttpPost = vi.fn();
            return { default: mockHttpPost, AdminPost: () => {}, HttpPostBlob: () => {}, BaseUrl: {} };
        });

        const apis = await import('../lib/apis');
        const mockHttp = await import('../lib/request');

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
        vi.doMock('../lib/request', () => {
            const mockHttpPost = vi.fn();
            return { default: mockHttpPost, AdminPost: () => {}, HttpPostBlob: () => {}, BaseUrl: {} };
        });

        const apis = await import('../lib/apis');
        const mockHttp = await import('../lib/request');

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

