import { CompletedTodos, useTodayTodoMarks } from '@/features/daily-report'
import { TodoList, useCompletedTodos, useTodoGroups, useTodos } from '@/features/todo'
import { extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from '@/shared/flash/FlashMessage'

export function TodosPage() {
  const todos = useTodos()
  const groups = useTodoGroups()
  const completed = useCompletedTodos()
  const marks = useTodayTodoMarks()

  if (todos.isError || groups.isError || completed.isError || marks.isError) {
    return <FlashMessage messages={extractErrorMessages(todos.error ?? groups.error ?? completed.error ?? marks.error)} />
  }
  if (!todos.data || !groups.data || !completed.data || !marks.data) {
    return <p className="text-sm text-muted-foreground">読み込んでいます</p>
  }

  return (
    <TodoList
      todos={todos.data}
      groups={groups.data}
      highlightTodoId={marks.data.highlightTodoId}
      missedTodoIds={marks.data.missedTodoIds}
      completed={<CompletedTodos todos={completed.data} />}
    />
  )
}
