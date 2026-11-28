import { Link, useParams } from 'react-router'
import { ROUTES } from '@/app/routes'
import { TodoRecords, todoRecordSummary, useTodoRecords } from '@/features/daily-report'
import { TodoDetail, useTodo, useTodoGroups } from '@/features/todo'
import { ApiError, extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from '@/shared/flash/FlashMessage'

function NotFound() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">見つかりません</h1>
      <Link to={ROUTES.todos} className="inline-flex min-h-11 items-center self-start text-sm text-link no-underline">
        ‹ やりたいことの一覧
      </Link>
    </div>
  )
}

export function TodoPage() {
  const id = Number(useParams().id)
  const todo = useTodo(id)
  const groups = useTodoGroups()
  const records = useTodoRecords(id)

  if (!Number.isInteger(id)) return <NotFound />
  // 記録の 404 が、やりたいことの 404 より先に届くこともある
  if ([todo.error, records.error].some((error) => error instanceof ApiError && error.status === 404)) return <NotFound />
  if (todo.isError || groups.isError || records.isError) {
    return <FlashMessage messages={extractErrorMessages(todo.error ?? groups.error ?? records.error)} />
  }
  if (!todo.data || !groups.data || !records.data) return <p className="text-sm text-muted-foreground">読み込んでいます</p>

  return (
    <TodoDetail
      todo={todo.data}
      groups={groups.data}
      summary={todoRecordSummary(records.data)}
      records={<TodoRecords records={records.data} />}
    />
  )
}
