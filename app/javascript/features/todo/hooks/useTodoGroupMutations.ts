import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createTodoGroup, updateTodoGroup } from '../lib/api'
import { todoGroupKeys } from '../lib/queryKeys'

export function useCreateTodoGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTodoGroup,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoGroupKeys.all }),
  })
}

export function useUpdateTodoGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: number; name: string }) => updateTodoGroup(id, name),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoGroupKeys.all }),
  })
}
