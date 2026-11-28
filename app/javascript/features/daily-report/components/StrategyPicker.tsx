import { useState } from 'react'
import { STRATEGY_KINDS, StrategyCreateDialog, useStrategies, type StrategyKind } from '@/features/strategy'
import { extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from '@/shared/flash/FlashMessage'
import { useAddReportStrategy } from '../hooks/useDailyReportMutations'
import { pickableStrategies } from '../lib/picker'
import type { DailyReport } from '../lib/types'
import { PickerEmpty, PickerOption, PickerShell } from './PickerShell'

type Props = {
  report: DailyReport
  kind: StrategyKind
  open: boolean
  onOpenChange: (open: boolean) => void
}

// 押した列の種類の戦略を選ぶ。一覧に無ければ、その場で登録してそのまま入れる(種類は押した列のものを初期値にする)
export function StrategyPicker({ report, kind, open, onOpenChange }: Props) {
  const strategies = useStrategies()
  const addStrategy = useAddReportStrategy(report.date)
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)

  // 次に開いた時は、探す言葉を空にして一覧から始める
  function close() {
    setQuery('')
    setCreating(false)
    onOpenChange(false)
  }
  const label = STRATEGY_KINDS.find((entry) => entry.kind === kind)?.label

  // 登録した後に計画へ入れるのが失敗しても、登録した物は選ぶ一覧に出るので、選び直せば同じ物を2件登録しない
  function add(strategyId: number) {
    addStrategy.mutate(strategyId, { onSettled: close })
  }

  function body() {
    if (strategies.isError) return <FlashMessage messages={extractErrorMessages(strategies.error)} />
    if (!strategies.data) return <PickerEmpty>読み込んでいます</PickerEmpty>

    const pickable = pickableStrategies(report, strategies.data, kind, query)
    if (pickable.length === 0) return <PickerEmpty>選べる{label}がありません</PickerEmpty>

    return pickable.map((strategy) => (
      <PickerOption key={strategy.id} disabled={addStrategy.isPending} onClick={() => add(strategy.id)}>
        {strategy.name}
      </PickerOption>
    ))
  }

  return (
    <>
      <PickerShell
        open={open && !creating}
        onOpenChange={(next) => !next && close()}
        title={`${label}を追加`}
        searchLabel={`${label}を探す`}
        query={query}
        onQueryChange={setQuery}
        createLabel={`＋ 新しい${label}を登録`}
        onCreate={() => setCreating(true)}
      >
        {body()}
      </PickerShell>
      <StrategyCreateDialog
        open={open && creating}
        onOpenChange={setCreating}
        defaultName={query.trim()}
        defaultKind={kind}
        onCreated={(strategy) => add(strategy.id)}
      />
    </>
  )
}
