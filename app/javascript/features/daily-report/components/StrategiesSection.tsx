import { useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes'
import { STRATEGY_KINDS, StrategyKindIcon, type StrategyKind } from '@/features/strategy'
import { cn } from '@/shared/ui/cn'
import { useRemoveReportStrategy, useUpdateReportStrategy } from '../hooks/useDailyReportMutations'
import { hasStrategyRecord } from '../lib/report'
import { IMPRESSION_MAX, impressionSchema } from '../lib/schema'
import type { DailyReport, ReportStrategy } from '../lib/types'
import { ArchivedLabel } from './ArchivedLabel'
import { AutosaveText } from './AutosaveText'
import { RatingPicker } from './RatingPicker'
import { RemoveButton } from './RemoveButton'
import { StrategyPicker } from './StrategyPicker'

// 戦略。レーザーとチャージの列に分ける。列は戦略の今の種類で決める
export function StrategiesSection({ report }: { report: DailyReport }) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-3.5">
      <div className="flex items-baseline justify-between border-b border-foreground pb-2">
        <h2 id={headingId} className="text-base font-bold md:text-lg">
          戦略
        </h2>
        <span className="text-xs text-muted-foreground">夜に 1〜5 で評価する</span>
      </div>
      <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
        {STRATEGY_KINDS.map(({ kind, label, hint }) => (
          <StrategyColumn
            key={kind}
            report={report}
            kind={kind}
            label={label}
            hint={hint}
            items={report.strategies.filter((item) => item.strategy.kind === kind)}
          />
        ))}
      </div>
    </section>
  )
}

type ColumnProps = {
  report: DailyReport
  kind: StrategyKind
  label: string
  hint: string
  items: ReportStrategy[]
}

function StrategyColumn({ report, kind, label, hint, items }: ColumnProps) {
  const [picking, setPicking] = useState(false)
  const laser = kind === 'laser'

  return (
    <section aria-label={label} className={cn('flex flex-col gap-2.5 rounded-[14px] p-3.5 md:p-4', laser ? 'bg-laser-soft' : 'bg-charge-soft')}>
      <div className="flex items-center gap-2">
        {laser ? <StrategyKindIcon className="size-5 stroke-laser" /> : <ChargeIcon />}
        <h3 className={cn('text-[15px] font-bold', laser ? 'text-laser' : 'text-charge')}>{label}</h3>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </div>
      {items.map((item) => (
        <StrategyCard key={item.id} date={report.date} item={item} tone={kind} />
      ))}
      <button
        type="button"
        onClick={() => setPicking(true)}
        className={cn(
          'min-h-11 rounded-[10px] border border-dashed text-sm',
          laser ? 'border-[#a9b1e6] text-laser' : 'border-[#e3b08c] text-charge',
        )}
      >
        ＋ {label}を追加
      </button>
      <StrategyPicker report={report} kind={kind} open={picking} onOpenChange={setPicking} />
    </section>
  )
}

function StrategyCard({ date, item, tone }: { date: string; item: ReportStrategy; tone: StrategyKind }) {
  const updateRating = useUpdateReportStrategy(date, item.id)
  const updateImpression = useUpdateReportStrategy(date, item.id)
  const remove = useRemoveReportStrategy(date, item.id)
  const { strategy } = item
  // 押した評価は保存を待たずに出し、失敗したら保存済みの値に戻す
  const rating = updateRating.isPending ? (updateRating.variables.rating ?? null) : item.rating
  // 外した行の欄は、消える時に残った文を送らない(送っても無い行なので 404 になる)
  const removed = useRef(false)

  return (
    <div className="flex flex-col gap-2 rounded-[10px] bg-card p-3 md:p-3.5">
      <div className="flex items-start justify-between gap-2">
        <span className="flex min-w-0 flex-wrap items-center gap-2 pt-2.5 text-[15px] font-medium break-all">
          {strategy.name}
          {strategy.archived_at !== null && <ArchivedLabel />}
        </span>
        <Link
          to={ROUTES.strategy(strategy.id)}
          className="ml-auto inline-flex min-h-11 shrink-0 items-center text-xs whitespace-nowrap text-link no-underline"
        >
          {strategy.use_count === 0 ? '初めて使う' : `過去の感想 ${strategy.use_count}件`}
        </Link>
        <RemoveButton
          name={strategy.name}
          confirmMessage={hasStrategyRecord(item) ? '評価と感想も消えます。' : null}
          disabled={remove.isPending}
          onRemove={() => {
            removed.current = true
            remove.mutate(undefined, { onError: () => (removed.current = false) })
          }}
        />
      </div>
      <RatingPicker
        label={`「${strategy.name}」の評価`}
        value={rating}
        tone={tone}
        disabled={updateRating.isPending}
        onChange={(next) => updateRating.mutate({ rating: next })}
      />
      <AutosaveText
        label={`「${strategy.name}」の感想`}
        value={item.impression}
        maxLength={IMPRESSION_MAX}
        schema={impressionSchema}
        placeholder="感想を書く"
        multiline
        save={(impression) => (removed.current ? Promise.resolve() : updateImpression.mutateAsync({ impression }))}
      />
    </div>
  )
}

function ChargeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden="true" className="size-5 stroke-charge">
      <rect x="2" y="7" width="18" height="10" rx="2" />
      <path d="M22 11v2" />
      <path d="M11 9l-2 3h4l-2 3" />
    </svg>
  )
}
