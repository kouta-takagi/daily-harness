import { useQuery } from '@tanstack/react-query'
import { fetchTodoGroups } from '../lib/api'
import { todoGroupKeys } from '../lib/queryKeys'

export function useTodoGroups() {
  return useQuery({ queryKey: todoGroupKeys.all, queryFn: fetchTodoGroups })
}
