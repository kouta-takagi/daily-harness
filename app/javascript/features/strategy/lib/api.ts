import { apiClient } from '@/shared/api/client'
import type { Strategy, StrategyDetail } from './types'

export type StrategyChanges = Partial<Pick<StrategyDetail, 'name' | 'kind' | 'memo'>>

export const fetchStrategies = () => apiClient.get<Strategy[]>('/api/strategies')
export const fetchStrategy = (id: number) => apiClient.get<StrategyDetail>(`/api/strategies/${id}`)
export const createStrategy = (strategy: Pick<Strategy, 'name' | 'kind'>) =>
  apiClient.post<StrategyDetail>('/api/strategies', { strategy })
// 2台で別の項目を直しても消し合わないよう、変えた項目だけを送る
export const updateStrategy = (id: number, changes: StrategyChanges) =>
  apiClient.patch<StrategyDetail>(`/api/strategies/${id}`, { strategy: changes })
export const archiveStrategy = (id: number) => apiClient.post<StrategyDetail>(`/api/strategies/${id}/archive`)
