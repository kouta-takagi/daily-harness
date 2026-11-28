import { useMutation, useQueryClient } from '@tanstack/react-query'
import { archiveStrategy, createStrategy, updateStrategy, type StrategyChanges } from '../lib/api'
import { strategyKeys } from '../lib/queryKeys'
import type { StrategyWithMemo } from '../lib/types'

export function useCreateStrategy() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createStrategy,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: strategyKeys.all }),
  })
}

// 保存の返事がそのまま詳細のキャッシュの形なので、詳細は置き換え、一覧は取り直す
function useSaveStrategyResult() {
  const queryClient = useQueryClient()
  return (strategy: StrategyWithMemo) => {
    queryClient.setQueryData(strategyKeys.detail(strategy.id), strategy)
    return queryClient.invalidateQueries({ queryKey: strategyKeys.lists() })
  }
}

export function useUpdateStrategy(id: number) {
  const saveResult = useSaveStrategyResult()
  return useMutation({
    mutationFn: (changes: StrategyChanges) => updateStrategy(id, changes),
    onSuccess: saveResult,
  })
}

export function useArchiveStrategy(id: number) {
  const saveResult = useSaveStrategyResult()
  return useMutation({
    mutationFn: () => archiveStrategy(id),
    onSuccess: saveResult,
  })
}
