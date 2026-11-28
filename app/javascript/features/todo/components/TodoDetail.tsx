import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ROUTES } from '@/app/routes'
import type { Todo, TodoGroup } from '../lib/types'
import { ArchiveTodoButton } from './ArchiveTodoButton'
import { TodoSettings } from './TodoSettings'

type Props = {
  todo: Todo
  groups: TodoGroup[]
}

export function TodoDetail({ todo, groups }: Props) {
  const navigate = useNavigate()
  const archived = todo.archived_at !== null

  return (
    <div className="flex flex-col gap-7">
      <Link to={ROUTES.todos} className="text-[13px] text-link no-underline">
        ‹ やりたいことの一覧
      </Link>

      <div className="flex flex-wrap items-start gap-4">
        <div className="mr-auto flex flex-col gap-2">
          <h1 className="text-[32px] font-bold break-all">{todo.name}</h1>
          {archived && (
            <p className="self-start rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">しまってあります</p>
          )}
        </div>
        {!archived && (
          <ArchiveTodoButton
            todo={todo}
            onArchived={() => {
              toast.success('しまいました')
              navigate(ROUTES.todos)
            }}
          />
        )}
      </div>

      {/* 日報での記録は、日報を作るときに左に足す */}
      <div className="flex w-full max-w-md">
        <TodoSettings todo={todo} groups={groups} />
      </div>
    </div>
  )
}
