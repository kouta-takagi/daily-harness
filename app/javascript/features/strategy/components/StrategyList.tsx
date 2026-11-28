import { Link } from 'react-router'
import { ROUTES } from '@/app/routes'
import { cn } from '@/shared/ui/cn'
import { groupByKind } from '../lib/kinds'
import type { Strategy } from '../lib/types'
import { StrategyCreateDialog } from './StrategyCreateDialog'

type Props = {
  strategies: Strategy[]
}

// 使った回数、平均の評価、最後に使った日と並べ替えは、日報で戦略を使った記録ができたら足す
export function StrategyList({ strategies }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-[32px] font-bold">戦略</h1>
        <StrategyCreateDialog />
      </div>

      <div className="grid items-start gap-5 md:grid-cols-2">
        {groupByKind(strategies).map(({ kind, label, hint, strategies }) => (
          <section
            key={kind}
            aria-label={label}
            className={cn('flex flex-col gap-2 rounded-[14px] p-3.5', kind === 'laser' ? 'bg-laser-soft' : 'bg-charge-soft')}
          >
            <div className="flex items-baseline gap-2.5 px-1 pt-0.5 pb-1.5">
              <h2 className={cn('text-base font-bold', kind === 'laser' ? 'text-laser' : 'text-charge')}>{label}</h2>
              <span className="text-xs text-muted-foreground">{hint}</span>
            </div>
            {strategies.length === 0 ? (
              <p className="rounded-[10px] bg-card px-4 py-6 text-center text-sm text-muted-foreground">まだありません</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {strategies.map((strategy) => (
                  <li key={strategy.id}>
                    <Link
                      to={ROUTES.strategy(strategy.id)}
                      className="flex min-h-11 items-center justify-between gap-3 rounded-[10px] bg-card px-4 py-3.5 text-foreground no-underline"
                    >
                      <span className="min-w-0 text-[15px] font-medium break-all">{strategy.name}</span>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="shrink-0 stroke-faint" strokeWidth="2" aria-hidden="true">
                        <path d="M9 6l6 6-6 6" />
                      </svg>
                    </Link>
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
