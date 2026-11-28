import { useQuery } from '@tanstack/react-query'
import { fetchStrategyUsage } from '../lib/api'
import { strategyKeys } from '../lib/queryKeys'

export function useStrategyUsage(id: number) {
  return useQuery({
    queryKey: strategyKeys.usage(id),
    queryFn: () => fetchStrategyUsage(id),
    enabled: Number.isInteger(id),
    // 無い id は、何度聞いても無い
    retry: false,
  })
}
