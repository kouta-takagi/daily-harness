import type { Strategy, StrategyKind } from './types'

export const STRATEGY_KINDS: { kind: StrategyKind; label: string; hint: string }[] = [
  { kind: 'laser', label: 'レーザー', hint: '集中するために' },
  { kind: 'charge', label: 'チャージ', hint: '元気に過ごすために' },
]

export const strategyKindLabel = (kind: StrategyKind) => STRATEGY_KINDS.find((entry) => entry.kind === kind)?.label ?? kind

// 一覧の列。戦略が無い種類も、空の列として出す
export function groupByKind<T extends Strategy>(strategies: T[]) {
  return STRATEGY_KINDS.map((entry) => ({
    ...entry,
    strategies: strategies.filter((strategy) => strategy.kind === entry.kind),
  }))
}
