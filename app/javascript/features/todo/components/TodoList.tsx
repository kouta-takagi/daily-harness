import { Search } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes'
import { cn } from '@/shared/ui/cn'
import { groupTodos, type GroupFilter } from '../lib/grouping'
import type { Todo, TodoGroup } from '../lib/types'
import { RoutineBadge } from './RoutineBadge'
import { TodoCreateDialog } from './TodoCreateDialog'
import { TodoGroupsDialog } from './TodoGroupsDialog'
import { TodoPasteDialog } from './TodoPasteDialog'

type Props = {
  todos: Todo[]
  groups: TodoGroup[]
  highlightTodoId?: number | null
  missedTodoIds?: number[]
  // 一覧の下に出す、完了したもの
  completed?: ReactNode
}

export function TodoList({ todos, groups, highlightTodoId = null, missedTodoIds = [], completed }: Props) {
  const [filter, setFilter] = useState<GroupFilter>('all')
  const [query, setQuery] = useState('')
  const grouped = groupTodos(todos, groups, filter, query)
  // 登録の窓のグループの初期値は、選んでいるタブのグループ。グループが無ければ登録の窓を出さない
  const defaultGroupId = filter === 'all' ? groups[0]?.id : filter

  const tabs: { value: GroupFilter; label: string; count: number }[] = [
    { value: 'all', label: 'すべて', count: todos.length },
    ...groups.map((group) => ({
      value: group.id,
      label: group.name,
      count: todos.filter((todo) => todo.todo_group_id === group.id).length,
    })),
  ]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-[32px] font-bold">やりたいこと</h1>
        <TodoGroupsDialog groups={groups} />
        {defaultGroupId !== undefined && (
          <>
            <TodoPasteDialog groups={groups} defaultGroupId={defaultGroupId} />
            <TodoCreateDialog groups={groups} defaultGroupId={defaultGroupId} />
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-b">
        <div role="tablist" aria-label="グループ" className="mr-auto flex gap-5 overflow-x-auto [scrollbar-width:none]">
          {tabs.map((tab) => {
            const selected = tab.value === filter
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setFilter(tab.value)}
                className={cn(
                  '-mb-px min-h-11 min-w-11 shrink-0 border-b-2 px-0.5 text-sm whitespace-nowrap',
                  selected ? 'border-foreground font-bold text-foreground' : 'border-transparent text-muted-foreground',
                )}
              >
                {tab.label}
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">{tab.count}</span>
              </button>
            )
          })}
        </div>
        <label className="mb-2 flex w-full items-center gap-2 rounded-[10px] border bg-card px-3 md:w-auto md:min-w-[220px]">
          <Search className="size-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            placeholder="探す"
            aria-label="やりたいことを探す"
            autoComplete="off"
            maxLength={100}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="flex-1 bg-transparent py-2.5 text-base outline-none md:text-sm"
          />
        </label>
      </div>

      {grouped.length === 0 ? (
        <p className="rounded-xl border bg-card px-5 py-8 text-center text-sm text-muted-foreground">
          {query.trim() === '' ? 'まだありません' : '見つかりません'}
        </p>
      ) : (
        grouped.map(({ group, todos }) => (
          <section key={group.id} aria-label={group.name} className="flex flex-col">
            <h2 className="mb-1.5 text-sm font-medium text-muted-foreground">{group.name}</h2>
            <ul className="overflow-hidden rounded-xl border bg-card">
              {todos.map((todo) => (
                <li key={todo.id} className="border-t border-divider first:border-t-0">
                  <Link
                    to={ROUTES.todo(todo.id)}
                    className="grid grid-cols-[22px_minmax(0,1fr)_auto_16px] items-center gap-3.5 px-[18px] py-3.5 text-foreground no-underline"
                  >
                    <span className="size-[18px] rounded-full border-[1.5px] border-faint" aria-hidden="true" />
                    <span className="flex flex-wrap items-center gap-2 text-[15px] font-medium">
                      {todo.name}
                      {todo.routine && <RoutineBadge />}
                      {missedTodoIds.includes(todo.id) && (
                        <span className="rounded-full bg-[#fcefe5] px-2 py-px text-xs font-normal text-[#a1460c]">昨日やらなかった</span>
                      )}
                    </span>
                    <span className="text-xs whitespace-nowrap text-muted-foreground">
                      {todo.id === highlightTodoId && '今日のハイライト'}
                    </span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="stroke-faint" strokeWidth="2" aria-hidden="true">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      {completed}
    </div>
  )
}
