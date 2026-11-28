import { useId, useState } from 'react'
import type { DailyReport, ReportTodo } from '../lib/types'
import { TodoPicker } from './TodoPicker'
import { TodoRow } from './TodoRow'

type Props = {
  report: DailyReport
  others: ReportTodo[]
  groupName: (id: number) => string | undefined
}

// その他。上にあるものほど優先し、↑ ↓ で並べ替える
export function OthersSection({ report, others, groupName }: Props) {
  const headingId = useId()
  const [picking, setPicking] = useState(false)

  return (
    <section aria-labelledby={headingId} className="flex flex-col">
      <div className="flex items-baseline justify-between border-b border-foreground pb-2">
        <h2 id={headingId} className="text-base font-bold md:text-lg">
          その他
        </h2>
        <span className="text-xs text-muted-foreground">上にあるものほど優先</span>
      </div>
      {others.length > 0 && (
        <ul>
          {others.map((item, index) => (
            <TodoRow
              key={item.id}
              date={report.date}
              item={item}
              groupName={groupName(item.todo.todo_group_id)}
              isFirst={index === 0}
              isLast={index === others.length - 1}
            />
          ))}
        </ul>
      )}
      <button type="button" onClick={() => setPicking(true)} className="mt-2.5 min-h-11 self-start text-sm font-medium text-link">
        ＋ その他を追加
      </button>
      <TodoPicker report={report} kind="other" open={picking} onOpenChange={setPicking} />
    </section>
  )
}
