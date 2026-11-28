import { StrategyList, useStrategies } from '@/features/strategy'
import { extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from '@/shared/flash/FlashMessage'

export function StrategiesPage() {
  const strategies = useStrategies()

  if (strategies.isError) return <FlashMessage messages={extractErrorMessages(strategies.error)} />
  if (!strategies.data) return <p className="text-sm text-muted-foreground">読み込んでいます</p>

  return <StrategyList strategies={strategies.data} />
}
