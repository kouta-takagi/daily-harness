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
