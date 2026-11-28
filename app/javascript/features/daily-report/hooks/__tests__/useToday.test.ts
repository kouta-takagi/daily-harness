import { act, renderHook } from '@testing-library/react'
import { useToday } from '../useToday'

// 日本時間 = UTC + 9時間
const at = (utc: string) => new Date(`${utc}Z`)

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, 'visibilityState', { value: state, configurable: true })
}

describe('useToday', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    setVisibility('visible')
  })
  afterEach(() => vi.useRealTimers())

  it('開いた時は、朝4時より前なら前の日', () => {
    vi.setSystemTime(at('2026-11-28T18:59:00'))
    const { result } = renderHook(() => useToday())
    expect(result.current).toBe('2026-11-28')
  })

  it('開いたまま朝4時を過ぎ、画面に戻った時に今日を求め直す', () => {
    vi.setSystemTime(at('2026-11-28T18:59:00'))
    const { result } = renderHook(() => useToday())

    vi.setSystemTime(at('2026-11-28T19:00:00'))
    act(() => document.dispatchEvent(new Event('visibilitychange')))

    expect(result.current).toBe('2026-11-29')
  })

  it('画面が隠れている間は、求め直さない', () => {
    vi.setSystemTime(at('2026-11-28T18:59:00'))
    const { result } = renderHook(() => useToday())

    vi.setSystemTime(at('2026-11-28T19:00:00'))
    setVisibility('hidden')
    act(() => document.dispatchEvent(new Event('visibilitychange')))

    expect(result.current).toBe('2026-11-28')
  })

  it('窓に戻った時(focus)にも求め直す', () => {
    vi.setSystemTime(at('2026-11-28T18:59:00'))
    const { result } = renderHook(() => useToday())

    vi.setSystemTime(at('2026-11-29T00:00:00'))
    act(() => window.dispatchEvent(new Event('focus')))

    expect(result.current).toBe('2026-11-29')
  })
})
