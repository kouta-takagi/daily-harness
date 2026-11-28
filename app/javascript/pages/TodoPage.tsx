import { Link, useParams } from 'react-router'
import { ROUTES } from '@/app/routes'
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

  if (!Number.isInteger(id)) return <NotFound />
  if (todo.error instanceof ApiError && todo.error.status === 404) return <NotFound />
  if (todo.isError || groups.isError) return <FlashMessage messages={extractErrorMessages(todo.error ?? groups.error)} />
  if (!todo.data || !groups.data) return <p className="text-sm text-muted-foreground">読み込んでいます</p>

  return <TodoDetail todo={todo.data} groups={groups.data} />
}
