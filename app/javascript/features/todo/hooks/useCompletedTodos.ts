import { useQuery } from '@tanstack/react-query'
import { fetchCompletedTodos } from '../lib/api'
import { todoKeys } from '../lib/queryKeys'

export function useCompletedTodos() {
  return useQuery({ queryKey: todoKeys.completedList(), queryFn: fetchCompletedTodos })
}
