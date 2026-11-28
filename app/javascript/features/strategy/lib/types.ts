export type StrategyKind = 'laser' | 'charge'

export type Strategy = {
  id: number
  name: string
  kind: StrategyKind
  archived_at: string | null
}

export type StrategyWithMemo = Strategy & {
  memo: string
}

// 日報で使った記録の要約。評価がある日だけを、使った日とする
export type StrategyUsageSummary = {
  use_count: number
  average_rating: number | null
  last_used_on: string | null
}

export type StrategyListItem = Strategy & StrategyUsageSummary

// 評価がある日1つ分の記録
export type StrategyUsageRecord = {
  id: number
  date: string
  rating: number
  impression: string
}

export type StrategyUsage = StrategyUsageSummary & {
  records: StrategyUsageRecord[]
}
