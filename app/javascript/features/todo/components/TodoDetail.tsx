import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ROUTES } from '@/app/routes'
import { ArchiveButton } from '@/shared/archive/ArchiveButton'
import { useArchiveTodo } from '../hooks/useTodoMutations'
import type { Todo, TodoGroup } from '../lib/types'
import { TodoSettings } from './TodoSettings'

type Props = {
  todo: Todo
  groups: TodoGroup[]
  // 日報での記録の要約の1行。選んだことが無ければ null
  summary?: string | null
  // 設定の左に出す、日報での記録
  records?: ReactNode
}

export function TodoDetail({ todo, groups, summary = null, records }: Props) {
  const navigate = useNavigate()
  const archiveTodo = useArchiveTodo(todo.id)
  const archived = todo.archived_at !== null

  function archive() {
    archiveTodo.mutate(undefined, {
      onSuccess: () => {
        toast.success('しまいました')
        navigate(ROUTES.todos)
      },
    })
  }

  return (
    <div className="flex flex-col gap-7">
      <Link to={ROUTES.todos} className="inline-flex min-h-11 items-center self-start text-[13px] text-link no-underline">
        ‹ やりたいことの一覧
      </Link>

      <div className="flex flex-wrap items-start gap-4">
        <div className="mr-auto flex flex-col gap-2">
          <h1 className="text-[32px] font-bold break-all">{todo.name}</h1>
          {summary !== null && <p className="text-sm text-muted-foreground">{summary}</p>}
          {archived && (
            <p className="self-start rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">しまってあります</p>
          )}
        </div>
        {!archived && (
          <ArchiveButton
            name={todo.name}
            isPending={archiveTodo.isPending}
            isError={archiveTodo.isError}
            error={archiveTodo.error}
            reset={archiveTodo.reset}
            onConfirm={archive}
          />
        )}
      </div>

      {/* 幅が足りなければ、日報での記録の下に設定を積む */}
      <div className="flex flex-wrap items-start gap-7">
        {records}
        <TodoSettings todo={todo} groups={groups} />
      </div>
    </div>
  )
}
