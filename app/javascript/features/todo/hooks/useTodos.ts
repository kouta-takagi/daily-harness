import { useQuery } from '@tanstack/react-query'
import { fetchTodos } from '../lib/api'
import { todoKeys } from '../lib/queryKeys'

export function useTodos() {
  return useQuery({ queryKey: todoKeys.lists(), queryFn: fetchTodos })
}
