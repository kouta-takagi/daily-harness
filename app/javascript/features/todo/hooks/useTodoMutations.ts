import { useMutation, useQueryClient } from '@tanstack/react-query'
import { archiveTodo, createTodo, pasteTodos, updateTodo, type TodoChanges } from '../lib/api'
import { todoKeys } from '../lib/queryKeys'
import type { Todo } from '../lib/types'

export function useCreateTodo() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTodo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  })
}

export function usePasteTodos() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ todoGroupId, text }: { todoGroupId: number; text: string }) => pasteTodos(todoGroupId, text),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: todoKeys.all }),
  })
}

// 保存の返事がそのまま詳細のキャッシュの形なので、詳細は置き換え、一覧は取り直す
function useSaveTodoResult() {
  const queryClient = useQueryClient()
  return (todo: Todo) => {
    queryClient.setQueryData(todoKeys.detail(todo.id), todo)
    return queryClient.invalidateQueries({ queryKey: todoKeys.lists() })
  }
}

export function useUpdateTodo(id: number) {
  const saveResult = useSaveTodoResult()
  return useMutation({
    mutationFn: (changes: TodoChanges) => updateTodo(id, changes),
    onSuccess: saveResult,
  })
}

export function useArchiveTodo(id: number) {
  const saveResult = useSaveTodoResult()
  return useMutation({
    mutationFn: () => archiveTodo(id),
    onSuccess: saveResult,
  })
}
