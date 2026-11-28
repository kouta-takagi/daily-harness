import { apiClient } from '@/shared/api/client'
import type { Strategy, StrategyListItem, StrategyUsage, StrategyWithMemo } from './types'

export type StrategyChanges = Partial<Pick<StrategyWithMemo, 'name' | 'kind' | 'memo'>>

export const fetchStrategies = () => apiClient.get<StrategyListItem[]>('/api/strategies')
export const fetchStrategy = (id: number) => apiClient.get<StrategyWithMemo>(`/api/strategies/${id}`)
export const fetchStrategyUsage = (id: number) => apiClient.get<StrategyUsage>(`/api/strategies/${id}/usage`)
export const createStrategy = (strategy: Pick<Strategy, 'name' | 'kind'>) =>
  apiClient.post<StrategyWithMemo>('/api/strategies', { strategy })
// 2台で別の項目を直しても消し合わないよう、変えた項目だけを送る
export const updateStrategy = (id: number, changes: StrategyChanges) =>
  apiClient.patch<StrategyWithMemo>(`/api/strategies/${id}`, { strategy: changes })
export const archiveStrategy = (id: number) => apiClient.post<StrategyWithMemo>(`/api/strategies/${id}/archive`)
