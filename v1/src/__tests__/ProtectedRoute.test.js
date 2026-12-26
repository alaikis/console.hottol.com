// @vitest-environment jsdom
/**
 * ==================== 控制台改版验收（T7.4）· 权限路由守卫 ====================
 * 覆盖 spec 场景「管理区/受保护路由 → /no-permission」的 UX 层守卫逻辑：
 *   - needsPermission：仅当路由声明了 requiresSuperUser / 非空 requiredPermissions 才需校验；
 *   - 未登录（无 appToken）→ 重定向 /sso；
 *   - 守卫渲染路径（超管/权限码比对/fail-closed 拉取失败）依赖 HttpPost 网络 mock，
 *     在 ACCEPTANCE.md 人工路径与真实环境 E2E 中覆盖。
 * 数据安全由后端鉴权保障（/admin/* HMAC + RBAC），前端守卫仅为 UX 层。
 */
import { describe, test, beforeEach, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'

describe('ProtectedRoute 登录态与权限守卫判定', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  test('needsPermission：无权限声明 → 不需要拉取用户信息', () => {
    const r = new ProtectedRoute({})
    expect(r.needsPermission()).toBe(false)
  })

  test('needsPermission：requiresSuperUser / 非空 requiredPermissions → 需要权限', () => {
    const r1 = new ProtectedRoute({ requiresSuperUser: true })
    expect(r1.needsPermission()).toBe(true)
    const r2 = new ProtectedRoute({ requiredPermissions: ['api:iam:user:list'] })
    expect(r2.needsPermission()).toBe(true)
  })

  test('needsPermission：空权限数组不触发校验', () => {
    const r = new ProtectedRoute({ requiredPermissions: [] })
    expect(r.needsPermission()).toBe(false)
  })

  test('未登录访问受保护路由 → 重定向登录页 /sso', () => {
    // 局限说明：本断言仅验证「内容未渲染」（守卫短路、不渲染 children），未直接断言跳转落点
    // （Navigate → /sso）；重定向目标由 ACCEPTANCE.md 真 E2E（§3.5 新版控制台路径）覆盖。
    localStorage.removeItem('appToken')
    render(
      <MemoryRouter initialEntries={['/some-private']}>
        <ProtectedRoute>
          <div>私有内容</div>
        </ProtectedRoute>
      </MemoryRouter>,
    )
    expect(screen.queryByText('私有内容')).toBeNull()
  })
})