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
    // 取り直しを待たない。取り直すと名前の欄が作り直され、呼んだ側の成功の処理が呼ばれなくなるため
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: todoGroupKeys.all })
    },
  })
}
