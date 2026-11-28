import { useId } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes'
import { formatMonthDayWithWeekday } from '@/shared/lib/dates'
import { cn } from '@/shared/ui/cn'
import type { StrategyKind, StrategyUsageRecord } from '../lib/types'

type Props = {
  // 新しい順
  records: StrategyUsageRecord[]
  kind: StrategyKind
}

// 評価がある日ごとの感想。各行からその日の日報へ飛ぶ
export function StrategyImpressions({ records, kind }: Props) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="flex flex-col">
      <h2 id={headingId} className="border-b border-foreground pb-2 text-lg font-bold">
        感想
      </h2>
      {records.length === 0 ? (
        <p className="py-6 text-sm text-muted-foreground">まだありません</p>
      ) : (
        <ul>
          {records.map((record) => (
            <li
              key={record.id}
              className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 border-b py-2 md:grid-cols-[104px_76px_minmax(0,1fr)] md:py-1.5"
            >
              <Link to={ROUTES.dailyReport(record.date)} className="inline-flex min-h-11 items-center text-sm text-link no-underline">
                {formatMonthDayWithWeekday(record.date)}
              </Link>
              <RatingCells rating={record.rating} kind={kind} />
              <p
                className={cn(
                  'col-span-2 pb-2 text-sm leading-[1.7] break-all whitespace-pre-line md:col-span-1 md:py-3',
                  record.impression === '' && 'text-faint',
                )}
              >
                {record.impression === '' ? '感想なし' : record.impression}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function RatingCells({ rating, kind }: { rating: number; kind: StrategyKind }) {
  return (
    <span role="img" aria-label={`評価 ${rating}`} className="inline-flex gap-[3px]">
      {[1, 2, 3, 4, 5].map((value) => (
        <span
          key={value}
          className={cn(
            'inline-block h-3.5 w-[11px] rounded-[2px]',
            value > rating ? 'bg-[#e7e9ed]' : kind === 'laser' ? 'bg-laser' : 'bg-[#d9631e]',
          )}
        />
      ))}
    </span>
  )
}
