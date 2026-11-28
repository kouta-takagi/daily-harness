import { useQuery } from '@tanstack/react-query'
import { fetchTodo } from '../lib/api'
import { todoKeys } from '../lib/queryKeys'

export function useTodo(id: number) {
  return useQuery({
    queryKey: todoKeys.detail(id),
    queryFn: () => fetchTodo(id),
    enabled: Number.isInteger(id),
    // 無い id は、何度聞いても無い
    retry: false,
  })
}
