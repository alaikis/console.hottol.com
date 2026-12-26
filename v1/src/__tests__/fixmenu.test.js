/**
 * ==================== 控制台改版验收（T7.4）· 服务区分组 ====================
 * 覆盖 spec 场景「控制台改版核心路径」：groupServiceMenus 业务域分组
 * （T6.2 后端菜单关键字 → 8 大业务域 + 「其他服务」兜底）。
 * 本文件与 /src/utils/fixmenu.js 同住仓库，运行方式见 tests 报告（本仓库测试运行器
 * 为 vitest，package.json scripts.test = "vitest"）。
 */
import { describe, test, expect } from 'vitest'
import { groupServiceMenus } from '../utils/fixmenu'

describe('groupServiceMenus 服务菜单业务域分组', () => {
  test('一级菜单按关键字命中业务域', () => {
    const menus = [
      { id: 1, top: 0, name: '授权' },
      { id: 2, top: 0, name: '短信' },
      { id: 3, top: 0, name: '存储服务' },
    ]
    const groups = groupServiceMenus(menus)
    const byKey = groups.reduce((m, g) => { m[g.key] = g; return m }, {})
    expect(byKey.auth.items.map(i => i.name)).toContain('授权')
    expect(byKey.messaging.items.map(i => i.name)).toContain('短信')
    expect(byKey.file.items.map(i => i.name)).toContain('存储服务')
  })

  test('未命中关键字的菜单归入「其他服务」兜底', () => {
    const menus = [
      { id: 1, top: 0, name: '解决方案' },
      { id: 2, top: 0, name: '大数据' },
    ]
    const groups = groupServiceMenus(menus)
    // 未命中任何业务域 → 应为空（无分组），全部落入 others
    expect(groups.length).toBe(1)
    expect(groups[0].key).toBe('others')
    expect(groups[0].items.map(i => i.name).sort()).toEqual(['大数据', '解决方案'])
  })

  test('非一级菜单子项不参与分组（top !== 0 忽略）', () => {
    const menus = [
      { id: 1, top: 0, name: '授权' },
      { id: 2, top: 1, name: '用户管理' },
      { id: 3, top: 1, name: '角色管理' },
    ]
    const groups = groupServiceMenus(menus)
    const auth = groups.find(g => g.key === 'auth')
    expect(auth.items.length).toBe(1)
    expect(auth.items[0].name).toBe('授权')
  })

  test('空分组自动隐藏（不返回空 items 分组）', () => {
    const menus = [{ id: 1, top: 0, name: '报表' }] // 只命中 report，其余分组为空
    const groups = groupServiceMenus(menus)
    expect(groups.length).toBe(1)
    expect(groups[0].key).toBe('report')
  })

  test('非数组输入返回空数组（防御）', () => {
    expect(groupServiceMenus(null)).toEqual([])
    expect(groupServiceMenus(undefined)).toEqual([])
    expect(groupServiceMenus({})).toEqual([])
    expect(groupServiceMenus('abc')).toEqual([])
  })
})