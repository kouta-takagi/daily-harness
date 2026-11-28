import { useState } from 'react'
import { cn } from '@/shared/ui/cn'
import { useDailyReportDates } from '../hooks/useDailyReport'
import { addDays, dayOfMonth, dayOfWeek, formatMonthDay, weekOf } from '@/shared/lib/dates'

type Props = {
  date: string
  onPick: (date: string) => void
}

// 日曜から土曜の週の帯。‹ › は帯だけを1週ずつ動かし、日を押すとその日を開く。日報がある日に点を付ける
export function WeekStrip({ date, onPick }: Props) {
  const [anchor, setAnchor] = useState(date)
  const [shownDate, setShownDate] = useState(date)
  // 開く日が変わったら、その日を含む週に戻す
  if (date !== shownDate) {
    setShownDate(date)
    setAnchor(date)
  }
  const week = weekOf(anchor)
  const dates = useDailyReportDates(week[0], week[6])
  const written = new Set(dates.data?.map((entry) => entry.date))

  return (
    <div role="group" aria-label="日付を選ぶ" className="flex items-center gap-1">
      <ArrowButton label="前の週" onClick={() => setAnchor(addDays(anchor, -7))}>
        ‹
      </ArrowButton>
      <div className="grid flex-1 grid-cols-7 gap-1 md:flex md:flex-none">
        {week.map((day) => {
          const selected = day === date
          const hasReport = written.has(day)
          return (
            <button
              key={day}
              type="button"
              aria-label={`${formatMonthDay(day)}、${hasReport ? '日報あり' : '日報なし'}`}
              aria-current={selected ? 'date' : undefined}
              onClick={() => onPick(day)}
              className={cn(
                'flex h-[52px] flex-col items-center justify-center gap-0.5 rounded-[10px] md:h-14 md:w-11',
                selected ? 'bg-primary text-primary-foreground' : 'border bg-card text-foreground',
              )}
            >
              <span className="text-[10px] opacity-80 md:text-[11px]">{dayOfWeek(day)}</span>
              <span className="text-sm font-bold md:text-[15px]">{dayOfMonth(day)}</span>
              <span
                aria-hidden="true"
                className={cn('size-[5px] rounded-full', hasReport ? (selected ? 'bg-highlight' : 'bg-link') : 'bg-transparent')}
              />
            </button>
          )
        })}
      </div>
      <ArrowButton label="次の週" onClick={() => setAnchor(addDays(anchor, 7))}>
        ›
      </ArrowButton>
    </div>
  )
}

function ArrowButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex h-[52px] w-9 shrink-0 items-center justify-center rounded-md text-lg text-muted-foreground hover:bg-muted md:h-14"
    >
      {children}
    </button>
  )
}
