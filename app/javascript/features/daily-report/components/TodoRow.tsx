import { ChevronDown, ChevronUp } from 'lucide-react'
import { useRef } from 'react'
import { RoutineBadge } from '@/features/todo'
import { cn } from '@/shared/ui/cn'
import { useMoveReportTodo, useRemoveReportTodo, useUpdateReportTodo } from '../hooks/useDailyReportMutations'
import { hasTodoRecord } from '../lib/report'
import { MEMO_MAX, memoSchema } from '../lib/schema'
import type { ReportTodo } from '../lib/types'
import { ArchivedLabel } from './ArchivedLabel'
import { AutosaveText } from './AutosaveText'
import { RemoveButton } from './RemoveButton'
import { ResultPicker } from './ResultPicker'

type Props = {
  date: string
  item: ReportTodo
  groupName: string | undefined
  isFirst: boolean
  isLast: boolean
}

// その他の1行。PC では名前の右に結果とメモ、スマホでは縦に積む
export function TodoRow({ date, item, groupName, isFirst, isLast }: Props) {
  const updateResult = useUpdateReportTodo(date, item.id)
  const updateMemo = useUpdateReportTodo(date, item.id)
  const remove = useRemoveReportTodo(date, item.id)
  const move = useMoveReportTodo(date, item.id)
  const { todo } = item
  // 押した結果は保存を待たずに出し、失敗したら保存済みの値に戻す
  const result = updateResult.isPending ? (updateResult.variables.result ?? null) : item.result
  const busy = remove.isPending || move.isPending
  // 外した行の欄は、消える時に残った文を送らない(送っても無い行なので 404 になる)
  const removed = useRef(false)

  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2 gap-y-2.5 border-b py-3.5 lg:grid-cols-[auto_minmax(0,1.2fr)_auto_minmax(0,1fr)_auto] lg:gap-x-3.5">
      <div className="flex flex-col">
        <MoveButton label={`「${todo.name}」を上へ`} disabled={isFirst || busy} onClick={() => move.mutate('up')}>
          <ChevronUp className="size-4" aria-hidden="true" />
        </MoveButton>
        <MoveButton label={`「${todo.name}」を下へ`} disabled={isLast || busy} onClick={() => move.mutate('down')}>
          <ChevronDown className="size-4" aria-hidden="true" />
        </MoveButton>
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2 text-[15px] font-medium break-all">
          {todo.name}
          {todo.archived_at !== null && <ArchivedLabel />}
        </span>
        <span className="flex items-center gap-2 text-xs text-muted-foreground">
          {groupName}
          {todo.routine && <RoutineBadge />}
        </span>
      </div>
      <div className="col-start-3 row-start-1 lg:col-start-5">
        <RemoveButton
          name={todo.name}
          confirmMessage={hasTodoRecord(item) ? '結果とメモも消えます。' : null}
          disabled={busy}
          onRemove={() => {
            removed.current = true
            remove.mutate(undefined, { onError: () => (removed.current = false) })
          }}
        />
      </div>
      <div className="col-span-3 lg:col-span-1 lg:col-start-3 lg:row-start-1">
        <ResultPicker
          label={`「${todo.name}」の結果`}
          value={result}
          disabled={updateResult.isPending}
          onChange={(next) => updateResult.mutate({ result: next })}
        />
      </div>
      <AutosaveText
        className="col-span-3 lg:col-span-1 lg:col-start-4 lg:row-start-1"
        label={`「${todo.name}」のメモ`}
        value={item.memo}
        maxLength={MEMO_MAX}
        schema={memoSchema}
        placeholder="一言メモを書く"
        save={(memo) => (removed.current ? Promise.resolve() : updateMemo.mutateAsync({ memo }))}
      />
    </li>
  )
}

function MoveButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={cn('inline-flex h-7 w-11 items-center justify-center rounded-md text-muted-foreground hover:bg-muted disabled:opacity-30')}
    >
      {children}
    </button>
  )
}
