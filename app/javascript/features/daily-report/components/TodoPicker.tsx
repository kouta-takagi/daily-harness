import { useState } from 'react'
import { RoutineBadge, TodoCreateDialog, useTodoGroups, useTodos, type Todo } from '@/features/todo'
import { extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from '@/shared/flash/FlashMessage'
import { useAddReportTodo } from '../hooks/useDailyReportMutations'
import { formatMonthDay } from '@/shared/lib/dates'
import { pickableTodos } from '../lib/picker'
import type { DailyReport } from '../lib/types'
import { PickerEmpty, PickerHeading, PickerOption, PickerShell } from './PickerShell'

type Props = {
  report: DailyReport
  kind: 'highlight' | 'other'
  open: boolean
  onOpenChange: (open: boolean) => void
}

// ハイライトかその他に入れるやりたいことを選ぶ。一覧に無ければ、その場で登録してそのまま入れる
export function TodoPicker({ report, kind, open, onOpenChange }: Props) {
  const todos = useTodos()
  const groups = useTodoGroups()
  const addTodo = useAddReportTodo(report.date)
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)

  // 次に開いた時は、探す言葉を空にして一覧から始める
  function close() {
    setQuery('')
    setCreating(false)
    onOpenChange(false)
  }
  const title = kind === 'highlight' ? 'ハイライトを選ぶ' : 'その他を追加'

  // 登録した後に計画へ入れるのが失敗しても、登録した物は選ぶ一覧に出るので、選び直せば同じ物を2件登録しない
  function add(todo: Pick<Todo, 'id'>) {
    addTodo.mutate({ todoId: todo.id, kind }, { onSettled: close })
  }

  function body() {
    if (todos.isError || groups.isError) return <FlashMessage messages={extractErrorMessages(todos.error ?? groups.error)} />
    if (!todos.data || !groups.data) return <PickerEmpty>読み込んでいます</PickerEmpty>

    const pickable = pickableTodos(report, todos.data, groups.data, query)
    if (pickable.previous.length === 0 && pickable.groups.length === 0) return <PickerEmpty>選べるやりたいことがありません</PickerEmpty>

    const groupName = (id: number) => groups.data.find((group) => group.id === id)?.name
    const option = (todo: Todo, showGroup: boolean) => (
      <PickerOption key={todo.id} disabled={addTodo.isPending} onClick={() => add(todo)}>
        <span className="flex flex-wrap items-center gap-1.5">
          {todo.name}
          {todo.routine && <RoutineBadge />}
        </span>
        {showGroup && <span className="shrink-0 text-xs text-muted-foreground">{groupName(todo.todo_group_id)}</span>}
      </PickerOption>
    )

    return (
      <>
        {pickable.previous.length > 0 && report.previous && (
          <section aria-label="前回やらなかった" className="flex flex-col">
            <PickerHeading tone="previous">前回({formatMonthDay(report.previous.date)})やらなかった</PickerHeading>
            {pickable.previous.map((todo) => option(todo, true))}
          </section>
        )}
        {pickable.groups.map(({ group, todos: items }) => (
          <section key={group.id} aria-label={group.name} className="flex flex-col">
            <PickerHeading>{group.name}</PickerHeading>
            {items.map((todo) => option(todo, false))}
          </section>
        ))}
      </>
    )
  }

  const firstGroupId = groups.data?.[0]?.id

  return (
    <>
      <PickerShell
        open={open && !creating}
        onOpenChange={(next) => !next && close()}
        title={title}
        searchLabel="やりたいことを探す"
        query={query}
        onQueryChange={setQuery}
        createLabel="＋ 新しいやりたいことを登録"
        onCreate={() => setCreating(true)}
      >
        {body()}
      </PickerShell>
      {groups.data && firstGroupId !== undefined && (
        <TodoCreateDialog
          open={open && creating}
          onOpenChange={setCreating}
          groups={groups.data}
          defaultGroupId={firstGroupId}
          defaultName={query.trim()}
          onCreated={add}
        />
      )}
    </>
  )
}
