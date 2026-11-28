import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ROUTES } from '@/app/routes'
import { ArchiveButton } from '@/shared/archive/ArchiveButton'
import { cn } from '@/shared/ui/cn'
import { useArchiveStrategy } from '../hooks/useStrategyMutations'
import { strategyKindLabel } from '../lib/kinds'
import type { StrategyDetail as StrategyDetailData } from '../lib/types'
import { StrategyKindIcon } from './StrategyKindIcon'
import { StrategyMemo } from './StrategyMemo'
import { StrategySettings } from './StrategySettings'

type Props = {
  strategy: StrategyDetailData
}

export function StrategyDetail({ strategy }: Props) {
  const navigate = useNavigate()
  const archiveStrategy = useArchiveStrategy(strategy.id)
  const archived = strategy.archived_at !== null
  const laser = strategy.kind === 'laser'

  function archive() {
    archiveStrategy.mutate(undefined, {
      onSuccess: () => {
        toast.success('しまいました')
        navigate(ROUTES.strategies)
      },
    })
  }

  return (
    <div className="flex flex-col gap-7">
      <Link to={ROUTES.strategies} className="inline-flex min-h-11 items-center self-start text-[13px] text-link no-underline">
        ‹ 戦略の一覧
      </Link>

      <div className="flex flex-wrap items-start gap-4">
        <div className="mr-auto flex min-w-0 flex-col gap-2">
          <span className={cn('inline-flex items-center gap-1.5 self-start text-[13px] font-bold', laser ? 'text-laser' : 'text-charge')}>
            <StrategyKindIcon className={cn('size-4', laser ? 'stroke-laser' : 'stroke-charge')} />
            {strategyKindLabel(strategy.kind)}
          </span>
          <h1 className="text-[32px] font-bold break-all">{strategy.name}</h1>
          {archived && (
            <p className="self-start rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold text-muted-foreground">しまってあります</p>
          )}
        </div>
        {!archived && (
          <ArchiveButton
            name={strategy.name}
            isPending={archiveStrategy.isPending}
            isError={archiveStrategy.isError}
            error={archiveStrategy.error}
            reset={archiveStrategy.reset}
            onConfirm={archive}
          />
        )}
      </div>

      {/* 使った日ごとの評価と感想は、日報で戦略を使った記録ができたら足す */}
      <div className="flex w-full max-w-xl flex-col gap-7">
        <StrategySettings strategy={strategy} />
        <StrategyMemo strategy={strategy} />
      </div>
    </div>
  )
}
