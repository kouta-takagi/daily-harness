import { useQuery } from '@tanstack/react-query'
import { fetchStrategy } from '../lib/api'
import { strategyKeys } from '../lib/queryKeys'

export function useStrategy(id: number) {
  return useQuery({
    queryKey: strategyKeys.detail(id),
    queryFn: () => fetchStrategy(id),
    enabled: Number.isInteger(id),
    // 無い id は、何度聞いても無い
    retry: false,
  })
}
