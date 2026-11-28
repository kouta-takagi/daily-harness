import { sameOriginPath } from '../navigation'

describe('sameOriginPath', () => {
  it('同じサイトのパスは、そのまま返す', () => {
    expect(sameOriginPath('/wants/1?tab=done#memo')).toBe('/wants/1?tab=done#memo')
  })

  it('同じサイトの URL は、パスにして返す', () => {
    expect(sameOriginPath(`${window.location.origin}/login`)).toBe('/login')
  })

  it('外のサイトの URL は、ホームに替える', () => {
    expect(sameOriginPath('https://evil.example.com/login')).toBe('/')
  })

  it('// で始まる外のサイトの URL も、ホームに替える', () => {
    expect(sameOriginPath('//evil.example.com/login')).toBe('/')
  })

  it('組み立てると // で始まるパスも、ホームに替える', () => {
    expect(sameOriginPath('/.//evil.example.com')).toBe('/')
    expect(sameOriginPath('/a/..//evil.example.com')).toBe('/')
  })

  it('バックスラッシュで外のサイトを指すパスも、ホームに替える', () => {
    expect(sameOriginPath('/\\evil.example.com')).toBe('/')
  })

  it('javascript: の URL は、ホームに替える', () => {
    expect(sameOriginPath('javascript:alert(1)')).toBe('/')
  })
})
