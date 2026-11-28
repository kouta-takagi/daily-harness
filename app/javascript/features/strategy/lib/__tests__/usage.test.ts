import { chartRecords, lastUsedLabel, usageSummary } from '../usage'
import type { StrategyUsageRecord } from '../types'

const today = '2026-11-28'

describe('lastUsedLabel', () => {
  it('今日なら「今日使った」', () => {
    expect(lastUsedLabel('2026-11-28', today)).toBe('今日使った')
  })

  it('前の日なら、何日前かを出す', () => {
    expect(lastUsedLabel('2026-11-27', today)).toBe('1日前に使った')
    expect(lastUsedLabel('2026-10-29', today)).toBe('30日前に使った')
  })

  it('今日より後の日なら、日付を出す', () => {
    expect(lastUsedLabel('2026-11-30', today)).toBe('11月30日に使った')
  })

  it('使ったことが無ければ「まだ使っていない」', () => {
    expect(lastUsedLabel(null, today)).toBe('まだ使っていない')
  })
})

describe('usageSummary', () => {
  it('回数、平均の評価(小数1桁)、最後に使った日を1行にする', () => {
    expect(usageSummary({ use_count: 6, average_rating: 3.8, last_used_on: today }, today)).toBe('6 回使い、平均の評価は 3.8。最後は今日')
  })

  it('平均の評価が整数でも、小数1桁で出す。最後が今日でなければ日付を出す', () => {
    expect(usageSummary({ use_count: 1, average_rating: 4, last_used_on: '2026-11-20' }, today)).toBe(
      '1 回使い、平均の評価は 4.0。最後は 11月20日',
    )
  })

  it('使ったことが無ければ「まだ使っていない」', () => {
    expect(usageSummary({ use_count: 0, average_rating: null, last_used_on: null }, today)).toBe('まだ使っていない')
  })
})

describe('chartRecords', () => {
  const record = (day: number): StrategyUsageRecord => ({
    id: day,
    date: `2026-10-${String(day).padStart(2, '0')}`,
    rating: 3,
    impression: '',
  })

  it('新しい順の記録から、直近30回を古い順にして返す', () => {
    const newestFirst = Array.from({ length: 31 }, (_, index) => record(31 - index))

    const chart = chartRecords(newestFirst)

    expect(chart).toHaveLength(30)
    expect(chart[0].id).toBe(2)
    expect(chart.at(-1)?.id).toBe(31)
  })

  it('ちょうど30回なら、全部を古い順にする', () => {
    const newestFirst = Array.from({ length: 30 }, (_, index) => record(30 - index))

    expect(chartRecords(newestFirst).map((item) => item.id)).toEqual(Array.from({ length: 30 }, (_, index) => index + 1))
  })

  it('30回に満たなければ、全部を古い順にする', () => {
    expect(chartRecords([record(3), record(1)]).map((item) => item.id)).toEqual([1, 3])
  })
})
