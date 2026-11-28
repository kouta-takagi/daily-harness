import { useId } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes'
import { cn } from '@/shared/ui/cn'
import { dayOfWeek, formatMonthDay } from '@/shared/lib/dates'
import type { DailyReportResult, TodoRecord } from '../lib/types'

const RESULT_BADGES: Record<DailyReportResult, { label: string; className: string }> = {
  done: { label: 'やった', className: 'bg-[#1e7f4a] text-white' },
  partial: { label: '一部やった', className: 'bg-[#fff1d6] text-[#8a5a00]' },
  not_done: { label: 'やらなかった', className: 'bg-muted text-[#4a525c]' },
}

function ResultBadge({ result }: { result: DailyReportResult | null }) {
  if (result === null) return <span className="text-xs text-muted-foreground">結果なし</span>
  const badge = RESULT_BADGES[result]
  return <span className={cn('justify-self-start rounded-full px-2.5 py-0.5 text-xs font-bold', badge.className)}>{badge.label}</span>
}

type Props = {
  records: TodoRecord[]
}

// やりたいことの詳細の「日報での記録」。行を押すと、その日の日報を開く
export function TodoRecords({ records }: Props) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-[1_1_520px] flex-col">
      <h2 id={headingId} className="border-b border-foreground pb-2 text-lg font-bold">
        日報での記録
      </h2>
      {records.length === 0 ? (
        <p className="py-3.5 text-sm text-muted-foreground">まだ日報で選んでいません</p>
      ) : (
        <ul>
          {records.map((record) => (
            <li key={record.id} className="border-b">
              <Link
                to={ROUTES.dailyReport(record.date)}
                className="grid min-h-11 grid-cols-[96px_96px_minmax(0,1fr)] items-center gap-3 py-3.5 text-foreground no-underline md:grid-cols-[112px_104px_minmax(0,1fr)]"
              >
                <span className="text-sm text-link">
                  {formatMonthDay(record.date)}({dayOfWeek(record.date)})
                </span>
                <ResultBadge result={record.result} />
                <span className={cn('text-sm break-all', record.memo === '' && 'text-[#8a929c]')}>
                  {record.memo === '' ? 'メモなし' : record.memo}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
