/**
 * ==================== 控制台改版验收（T7.4）· JWT claim 解析 ====================
 * 覆盖 spec 场景「登录 → 租户切换」前后端的接入点：decodeJwtClaims / getClaimTenantId
 * （T7.2 双 claim 平滑迁移，tenant_id 优先、merchant_id 兜底、null 安全）。
 * 与后端 repository/middleware 的 claimTenantID 测试互为镜像（后端 Go 侧）。
 */
import { describe, test, expect } from 'vitest'
import { decodeJwtClaims, getClaimTenantId } from '../utils/request'

// 构造生产格式的 token：base64( header.payload.sig )，payload 为 base64url 编码
function makeWrappedToken(payload) {
  function b64url(o) {
    return btoa(JSON.stringify(o))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  }
  const header = { alg: 'HS512', typ: 'JWT' }
  const raw = [b64url(header), b64url(payload), 'signature-placeholder'].join('.')
  return btoa(raw)
}

describe('decodeJwtClaims 解析 base64 包裹的 JWT payload', () => {
  test('新双 claim token（tenant_id + merchant_id + session_id）', () => {
    const token = makeWrappedToken({
      User: 1001,
      tenant_id: 7,
      merchant_id: 7,
      session_id: 'sess-abc',
      exp: 9999999999,
    })
    const claims = decodeJwtClaims(token)
    expect(claims).not.toBeNull()
    expect(claims.User).toBe(1001)
    expect(claims.tenant_id).toBe(7)
    expect(claims.session_id).toBe('sess-abc')
  })

  test('旧 token（无 tenant_id）仍可解码', () => {
    const token = makeWrappedToken({ User: 88, merchant_id: 88, exp: 9999999999 })
    const claims = decodeJwtClaims(token)
    expect(claims.merchant_id).toBe(88)
    expect(claims.tenant_id).toBeUndefined()
  })

  test('异常输入返回 null（不抛异常）', () => {
    expect(decodeJwtClaims(null)).toBeNull()
    expect(decodeJwtClaims(undefined)).toBeNull()
    expect(decodeJwtClaims('')).toBeNull()
    expect(decodeJwtClaims('not-base64!!')).toBeNull()
    expect(decodeJwtClaims(btoa('nodots'))).toBeNull()
    expect(decodeJwtClaims(btoa('a.{bad-json}.c'))).toBeNull()
  })
})

describe('getClaimTenantId 提取当前租户标识', () => {
  test('tenant_id 优先于 merchant_id（新 claim）', () => {
    expect(getClaimTenantId({ tenant_id: 7, merchant_id: 7 })).toBe('7')
  })

  test('旧 claim merchant_id 兜底（无 tenant_id）', () => {
    expect(getClaimTenantId({ merchant_id: 88 })).toBe('88')
  })

  test('tenant_id 为 0/空 时回退 merchant_id', () => {
    expect(getClaimTenantId({ tenant_id: 0, merchant_id: 99 })).toBe('99')
    expect(getClaimTenantId({ tenant_id: null, merchant_id: 99 })).toBe('99')
  })

  test('无任一 claim 返回 null（纯旧 token，不注入请求头）', () => {
    expect(getClaimTenantId({})).toBeNull()
    expect(getClaimTenantId({ User: 1 })).toBeNull()
    expect(getClaimTenantId(undefined)).toBeNull()
    expect(getClaimTenantId(null)).toBeNull()
  })

  test('数值/字符串统一返回字符串形态（与 X-Tenant-Id 请求头语义一致）', () => {
    expect(getClaimTenantId({ tenant_id: '7' })).toBe('7')
    expect(getClaimTenantId({ merchant_id: 7.0 })).toBe('7')
  })
})