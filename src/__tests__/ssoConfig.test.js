import { describe, test, expect } from 'vitest'
import { appendSsoCode } from '../utils/ssoConfig'

describe('appendSsoCode 外部系统回跳补带 code', () => {
  test('绝对 URL 无 query 时用 ? 连接', () => {
    expect(appendSsoCode('https://ec.alaikis.com/sso', 'abc123'))
      .toBe('https://ec.alaikis.com/sso?code=abc123')
  })
  test('绝对 URL 已带 query 时用 & 连接', () => {
    expect(appendSsoCode('https://ec.alaikis.com/sso?a=1', 'abc123'))
      .toBe('https://ec.alaikis.com/sso?a=1&code=abc123')
  })
  test('code 需要 URL 编码', () => {
    expect(appendSsoCode('https://ec.alaikis.com/sso', 'a b&c'))
      .toBe('https://ec.alaikis.com/sso?code=a%20b%26c')
  })
  test('相对路径原样返回（门户 SPA 流程不需要 code）', () => {
    expect(appendSsoCode('/Self/corp/info', 'abc123')).toBe('/Self/corp/info')
  })
  test('code 为空原样返回', () => {
    expect(appendSsoCode('https://ec.alaikis.com/sso', '')).toBe('https://ec.alaikis.com/sso')
    expect(appendSsoCode('https://ec.alaikis.com/sso', null)).toBe('https://ec.alaikis.com/sso')
  })
  test('url 为空原样返回', () => {
    expect(appendSsoCode('', 'abc123')).toBe('')
  })
  test('http 协议同样处理', () => {
    expect(appendSsoCode('http://localhost:3000/sso', 'x')).toBe('http://localhost:3000/sso?code=x')
  })
})