import { useQuery } from '@tanstack/react-query'
import { fetchStrategies } from '../lib/api'
import { strategyKeys } from '../lib/queryKeys'

export function useStrategies() {
  return useQuery({ queryKey: strategyKeys.lists(), queryFn: fetchStrategies })
}
