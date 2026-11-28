import type { StrategyListItem } from './types'

export type StrategySortOrder = 'recent' | 'rating' | 'count'

export const STRATEGY_SORT_ORDERS: { order: StrategySortOrder; label: string }[] = [
  { order: 'recent', label: '最近使った順' },
  { order: 'rating', label: '評価の高い順' },
  { order: 'count', label: 'よく使う順' },
]

type UsedStrategy = StrategyListItem & { average_rating: number; last_used_on: string }

const isUsed = (strategy: StrategyListItem): strategy is UsedStrategy => strategy.use_count > 0

const compareUsed: Record<StrategySortOrder, (a: UsedStrategy, b: UsedStrategy) => number> = {
  recent: (a, b) => b.last_used_on.localeCompare(a.last_used_on),
  rating: (a, b) => b.average_rating - a.average_rating,
  count: (a, b) => b.use_count - a.use_count,
}

const byCreated = (a: StrategyListItem, b: StrategyListItem) => a.id - b.id

// 使ったことの無いものは、どの並べ方でも下に置く。並べる値が同じものと使ったことの無いものは、作った順にする
export function sortStrategies(strategies: StrategyListItem[], order: StrategySortOrder): StrategyListItem[] {
  const used = strategies.filter(isUsed).sort((a, b) => compareUsed[order](a, b) || byCreated(a, b))
  const unused = strategies.filter((strategy) => !isUsed(strategy)).sort(byCreated)
  return [...used, ...unused]
}
