import { sortStrategies } from '../sort'
import type { StrategyListItem } from '../types'

const strategy = (id: number, usage: Partial<StrategyListItem> = {}): StrategyListItem => ({
  id,
  name: `戦略${id}`,
  kind: 'laser',
  archived_at: null,
  use_count: 0,
  average_rating: null,
  last_used_on: null,
  ...usage,
})

const ids = (strategies: StrategyListItem[]) => strategies.map((item) => item.id)

describe('sortStrategies', () => {
  const unusedOld = strategy(1)
  const recentLow = strategy(2, { use_count: 2, average_rating: 2.5, last_used_on: '2026-11-28' })
  const unusedNew = strategy(3)
  const oldHigh = strategy(4, { use_count: 1, average_rating: 4.8, last_used_on: '2026-11-20' })
  const middleMany = strategy(5, { use_count: 12, average_rating: 3.4, last_used_on: '2026-11-25' })
  const list = [unusedOld, recentLow, unusedNew, oldHigh, middleMany]

  it('最近使った順は、最後に使った日が新しいものから並べる', () => {
    expect(ids(sortStrategies(list, 'recent'))).toEqual([2, 5, 4, 1, 3])
  })

  it('評価の高い順は、平均の評価が高いものから並べる', () => {
    expect(ids(sortStrategies(list, 'rating'))).toEqual([4, 5, 2, 1, 3])
  })

  it('よく使う順は、使った回数が多いものから並べる', () => {
    expect(ids(sortStrategies(list, 'count'))).toEqual([5, 2, 4, 1, 3])
  })

  it('使ったことの無いものは、どの並べ方でも下に、作った順で置く', () => {
    for (const order of ['recent', 'rating', 'count'] as const) {
      expect(ids(sortStrategies([unusedNew, recentLow, unusedOld], order))).toEqual([2, 1, 3])
    }
  })

  it('並べる値が同じものは、作った順で置く', () => {
    const sameDayNew = strategy(7, { use_count: 3, average_rating: 3, last_used_on: '2026-11-28' })
    const sameDayOld = strategy(6, { use_count: 3, average_rating: 3, last_used_on: '2026-11-28' })

    for (const order of ['recent', 'rating', 'count'] as const) {
      expect(ids(sortStrategies([sameDayNew, sameDayOld], order))).toEqual([6, 7])
    }
  })

  it('渡した配列を並べ替えない', () => {
    sortStrategies(list, 'count')

    expect(ids(list)).toEqual([1, 2, 3, 4, 5])
  })
})
