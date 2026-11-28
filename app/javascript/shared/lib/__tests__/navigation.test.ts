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
})
