import { Link, useParams } from 'react-router'
import { ROUTES } from '@/app/routes'
import { useToday } from '@/features/daily-report'
import { StrategyDetail, useStrategy } from '@/features/strategy'
import { ApiError, extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from '@/shared/flash/FlashMessage'

function NotFound() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">見つかりません</h1>
      <Link to={ROUTES.strategies} className="inline-flex min-h-11 items-center self-start text-sm text-link no-underline">
        ‹ 戦略の一覧
      </Link>
    </div>
  )
}

export function StrategyPage() {
  const id = Number(useParams().id)
  const strategy = useStrategy(id)
  const today = useToday()

  if (!Number.isInteger(id)) return <NotFound />
  if (strategy.error instanceof ApiError && strategy.error.status === 404) return <NotFound />
  if (strategy.isError) return <FlashMessage messages={extractErrorMessages(strategy.error)} />
  if (!strategy.data) return <p className="text-sm text-muted-foreground">読み込んでいます</p>

  return <StrategyDetail strategy={strategy.data} today={today} />
}
