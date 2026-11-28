import { TodoList, useTodoGroups, useTodos } from '@/features/todo'
import { extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from '@/shared/flash/FlashMessage'

export function TodosPage() {
  const todos = useTodos()
  const groups = useTodoGroups()

  if (todos.isError || groups.isError) return <FlashMessage messages={extractErrorMessages(todos.error ?? groups.error)} />
  if (!todos.data || !groups.data) return <p className="text-sm text-muted-foreground">読み込んでいます</p>

  return <TodoList todos={todos.data} groups={groups.data} />
}
