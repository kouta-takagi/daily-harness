import { ChevronDown } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { useUpdateReportTodo, useRemoveReportTodo } from '../hooks/useDailyReportMutations'
import { hasTodoRecord } from '../lib/report'
import { MEMO_MAX, memoSchema } from '../lib/schema'
import type { DailyReport, ReportTodo } from '../lib/types'
import { ArchivedLabel } from './ArchivedLabel'
import { AutosaveText } from './AutosaveText'
import { RemoveButton } from './RemoveButton'
import { ResultPicker } from './ResultPicker'
import { TodoPicker } from './TodoPicker'

type Props = {
  report: DailyReport
  highlight: ReportTodo | null
  groupName: (id: number) => string | undefined
}

// ハイライト。選ぶ一覧から入れ直すと置き換わる。空なら目立たせて、選ぶのを促す
export function HighlightSection({ report, highlight, groupName }: Props) {
  const headingId = useId()
  const [picking, setPicking] = useState(false)

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3 md:gap-4">
      <div className="flex items-center gap-2.5">
        <h2 id={headingId} className="text-[13px] font-medium text-muted-foreground md:text-sm">
          ハイライト
        </h2>
        {highlight && (
          <span className="rounded-full border px-2.5 text-xs text-muted-foreground">{groupName(highlight.todo.todo_group_id)}</span>
        )}
        {highlight?.todo.archived_at && <ArchivedLabel />}
      </div>
      {highlight ? (
        <HighlightItem date={report.date} item={highlight} onRepick={() => setPicking(true)} />
      ) : (
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="min-h-16 rounded-xl border-2 border-dashed border-[#e3c63a] bg-[#fffbe0] px-4 text-left text-lg font-bold text-foreground md:text-xl"
        >
          ＋ ハイライトを選ぶ
          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">今日いちばんやりたい1件</span>
        </button>
      )}
      <TodoPicker report={report} kind="highlight" open={picking} onOpenChange={setPicking} />
    </section>
  )
}

function HighlightItem({ date, item, onRepick }: { date: string; item: ReportTodo; onRepick: () => void }) {
  const updateResult = useUpdateReportTodo(date, item.id)
  const updateMemo = useUpdateReportTodo(date, item.id)
  const remove = useRemoveReportTodo(date, item.id)
  const result = updateResult.isPending ? (updateResult.variables.result ?? null) : item.result
  // 外した行の欄は、消える時に残った文を送らない(送っても無い行なので 404 になる)
  const removed = useRef(false)

  return (
    <>
      <div className="flex items-start gap-2">
        <button type="button" onClick={onRepick} aria-label={`ハイライト「${item.todo.name}」を選び直す`} className="min-w-0 flex-1 text-left">
          <span className="box-decoration-clone bg-[linear-gradient(transparent_58%,var(--highlight)_58%,var(--highlight)_92%,transparent_92%)] px-1 text-2xl leading-[1.45] font-bold break-all md:text-[34px] md:leading-[1.35]">
            {item.todo.name}
          </span>
          <ChevronDown className="ml-1 inline size-5 align-middle text-muted-foreground" aria-hidden="true" />
        </button>
        <RemoveButton
          name={item.todo.name}
          confirmMessage={hasTodoRecord(item) ? '結果とメモも消えます。' : null}
          disabled={remove.isPending}
          onRemove={() => {
            removed.current = true
            remove.mutate(undefined, { onError: () => (removed.current = false) })
          }}
        />
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center">
        <ResultPicker
          label="ハイライトの結果"
          value={result}
          disabled={updateResult.isPending}
          onChange={(next) => updateResult.mutate({ result: next })}
        />
        <AutosaveText
          className="md:flex-[1_1_240px]"
          label="ハイライトのメモ"
          value={item.memo}
          maxLength={MEMO_MAX}
          schema={memoSchema}
          placeholder="一言メモを書く"
          save={(memo) => (removed.current ? Promise.resolve() : updateMemo.mutateAsync({ memo }))}
        />
      </div>
    </>
  )
}
