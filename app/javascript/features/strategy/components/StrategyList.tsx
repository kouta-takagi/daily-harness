import { useState } from 'react'
import { Link } from 'react-router'
import { ROUTES } from '@/app/routes'
import { cn } from '@/shared/ui/cn'
import { groupByKind } from '../lib/kinds'
import { STRATEGY_SORT_ORDERS, sortStrategies, type StrategySortOrder } from '../lib/sort'
import type { StrategyKind, StrategyListItem } from '../lib/types'
import { averageLabel, lastUsedLabel } from '../lib/usage'
import { StrategyCreateDialog } from './StrategyCreateDialog'

type Props = {
  strategies: StrategyListItem[]
  today: string
}

export function StrategyList({ strategies, today }: Props) {
  // 選んだ並べ方は覚えない。開くたびに最近使った順から始める
  const [order, setOrder] = useState<StrategySortOrder>('recent')

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-[32px] font-bold">戦略</h1>
        <div role="group" aria-label="並べ方" className="inline-flex rounded-[10px] bg-[#e7e9ed] p-[3px]">
          {STRATEGY_SORT_ORDERS.map((entry) => (
            <button
              key={entry.order}
              type="button"
              aria-pressed={order === entry.order}
              onClick={() => setOrder(entry.order)}
              className={cn(
                'min-h-11 rounded-[7px] px-3 text-[13px] md:px-3.5',
                order === entry.order ? 'bg-card font-bold text-foreground shadow-sm' : 'text-[#4a525c]',
              )}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <StrategyCreateDialog />
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2">
        {groupByKind(sortStrategies(strategies, order)).map(({ kind, label, hint, strategies: items }) => (
          <section
            key={kind}
            aria-label={label}
            className={cn('flex flex-col gap-2 rounded-[14px] p-3.5', kind === 'laser' ? 'bg-laser-soft' : 'bg-charge-soft')}
          >
            <div className="flex items-baseline gap-2.5 px-1 pt-0.5 pb-1.5">
              <h2 className={cn('text-base font-bold', kind === 'laser' ? 'text-laser' : 'text-charge')}>{label}</h2>
              <span className="text-xs text-muted-foreground">{hint}</span>
            </div>
            {items.length === 0 ? (
              <p className="rounded-[10px] bg-card px-4 py-6 text-center text-sm text-muted-foreground">まだありません</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {items.map((strategy) => (
                  <li key={strategy.id}>
                    <StrategyCard strategy={strategy} today={today} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}

function StrategyCard({ strategy, today }: { strategy: StrategyListItem; today: string }) {
  return (
    <Link
      to={ROUTES.strategy(strategy.id)}
      className="flex min-h-11 flex-col gap-2.5 rounded-[10px] bg-card px-4 py-3.5 text-foreground no-underline"
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="min-w-0 text-[15px] font-medium break-all">{strategy.name}</span>
        {strategy.use_count > 0 && (
          <span className="text-xs whitespace-nowrap text-muted-foreground">{strategy.use_count}回使った</span>
        )}
      </span>
      {strategy.average_rating !== null && <AverageBar rating={strategy.average_rating} kind={strategy.kind} />}
      <span className="text-xs text-muted-foreground">{lastUsedLabel(strategy.last_used_on, today)}</span>
    </Link>
  )
}

// 平均の評価の帯。5 を満点とする。幅は SVG の属性で描く(style を使わず、CSP の style-src に関わらない)
function AverageBar({ rating, kind }: { rating: number; kind: StrategyKind }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg aria-hidden="true" className="h-1.5 w-0 flex-1 overflow-hidden rounded-full bg-[#e7e9ed]">
        <rect
          width={`${(rating / 5) * 100}%`}
          height="100%"
          rx="3"
          className={kind === 'laser' ? 'fill-laser' : 'fill-[#d9631e]'}
        />
      </svg>
      <span className="min-w-16 text-right text-[13px] font-bold">{averageLabel(rating)}</span>
    </span>
  )
}
