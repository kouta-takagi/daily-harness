import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ROUTES } from '@/app/routes'
import { extractErrorMessages } from '@/shared/api/client'
import { ArchiveButton } from '@/shared/archive/ArchiveButton'
import { FlashMessage } from '@/shared/flash/FlashMessage'
import { cn } from '@/shared/ui/cn'
import { useArchiveStrategy } from '../hooks/useStrategyMutations'
import { useStrategyUsage } from '../hooks/useStrategyUsage'
import { strategyKindLabel } from '../lib/kinds'
import type { StrategyWithMemo } from '../lib/types'
import { chartRecords, usageSummary } from '../lib/usage'
import { StrategyImpressions } from './StrategyImpressions'
import { StrategyKindIcon } from './StrategyKindIcon'
import { StrategyMemo } from './StrategyMemo'
import { StrategyRatingChart } from './StrategyRatingChart'
import { StrategySettings } from './StrategySettings'

type Props = {
  strategy: StrategyWithMemo
  today: string
}

export function StrategyDetail({ strategy, today }: Props) {
  const navigate = useNavigate()
  const archiveStrategy = useArchiveStrategy(strategy.id)
  const usage = useStrategyUsage(strategy.id)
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
          {usage.data && <p className="text-sm text-muted-foreground">{usageSummary(usage.data, today)}</p>}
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

      {usage.data && usage.data.records.length > 0 && (
        <StrategyRatingChart records={chartRecords(usage.data.records)} kind={strategy.kind} />
      )}

      <div className="flex flex-wrap items-start gap-7">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col">
          {usage.isError ? (
            <FlashMessage messages={extractErrorMessages(usage.error)} />
          ) : usage.data ? (
            <StrategyImpressions records={usage.data.records} kind={strategy.kind} />
          ) : (
            <p className="text-sm text-muted-foreground">読み込んでいます</p>
          )}
        </div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-7">
          <StrategySettings strategy={strategy} />
          <StrategyMemo strategy={strategy} />
        </div>
      </div>
    </div>
  )
}
