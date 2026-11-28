import { formatMonthDay, formatSlashDate } from '@/shared/lib/dates'
import { cn } from '@/shared/ui/cn'
import type { StrategyKind, StrategyUsageRecord } from '../lib/types'

// 日付を棒ごとに出すと重なるので、これより多い時は最初と最後の日付だけを出す
const LABEL_EVERY_BAR_MAX = 10

// 評価 1〜5 の棒の高さ(5 で 100px)
const BAR_HEIGHT: Record<number, string> = { 1: 'h-5', 2: 'h-10', 3: 'h-15', 4: 'h-20', 5: 'h-25' }

type Props = {
  // 古い順
  records: StrategyUsageRecord[]
  kind: StrategyKind
}

// 使った日ごとの評価の棒グラフ
export function StrategyRatingChart({ records, kind }: Props) {
  const labelEveryBar = records.length <= LABEL_EVERY_BAR_MAX
  const description = records.map((record) => `${formatMonthDay(record.date)} ${record.rating}`).join('、')

  return (
    <figure className="rounded-xl border bg-card px-4 pt-5 pb-3.5 md:px-5">
      <figcaption className="mb-3.5 text-[13px] text-muted-foreground">使った日ごとの評価</figcaption>
      <div role="img" aria-label={description} className="flex h-30 items-end gap-1 border-b md:gap-3.5">
        {records.map((record) => (
          <div key={record.id} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            <span className="text-[11px] font-bold md:text-xs">{record.rating}</span>
            <span className={cn('block w-full max-w-11 rounded-t-md', BAR_HEIGHT[record.rating], barColor(kind, record.rating))} />
          </div>
        ))}
      </div>
      {labelEveryBar ? (
        <div aria-hidden="true" className="flex gap-1 pt-1.5 text-xs text-muted-foreground md:gap-3.5">
          {records.map((record) => (
            <span key={record.id} className="min-w-0 flex-1 text-center">
              {formatSlashDate(record.date)}
            </span>
          ))}
        </div>
      ) : (
        <div aria-hidden="true" className="flex justify-between pt-1.5 text-xs text-muted-foreground">
          <span>{formatSlashDate(records[0].date)}</span>
          <span>{formatSlashDate(records[records.length - 1].date)}</span>
        </div>
      )}
    </figure>
  )
}

// 評価が 2 以下の棒は、薄い色にする
function barColor(kind: StrategyKind, rating: number) {
  const low = rating <= 2
  if (kind === 'laser') return low ? 'bg-[#a9b1e6]' : 'bg-laser'
  return low ? 'bg-[#e3b08c]' : 'bg-[#d9631e]'
}
