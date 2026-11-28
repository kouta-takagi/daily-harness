import { useId } from 'react'
import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { NameField } from '@/shared/form/NameField'
import { useUpdateStrategy } from '../hooks/useStrategyMutations'
import { STRATEGY_NAME_MAX, strategyNameSchema } from '../lib/schema'
import type { StrategyWithMemo } from '../lib/types'
import { StrategyKindPicker } from './StrategyKindPicker'

type Props = {
  strategy: StrategyWithMemo
}

// 詳細の設定(名前と種類)。ボタンを押さずに、変えた項目だけを保存する
export function StrategySettings({ strategy }: Props) {
  const updateStrategy = useUpdateStrategy(strategy.id)
  const kindLabelId = useId()
  const readOnly = strategy.archived_at !== null
  // 保存の返事が来るまでは、前の値から次の値を作ってしまうので、選び直せないようにする
  const saving = updateStrategy.isPending

  return (
    <section aria-label="設定" className="flex flex-col gap-[18px] rounded-xl border bg-card p-5">
      <MutationFlashMessage isError={updateStrategy.isError} error={updateStrategy.error} reset={updateStrategy.reset} />
      <NameField
        key={strategy.name}
        name={strategy.name}
        disabled={readOnly}
        schema={strategyNameSchema}
        maxLength={STRATEGY_NAME_MAX}
        onSave={(name, revert) => updateStrategy.mutate({ name }, { onError: revert })}
      />
      <div className="flex flex-col gap-1.5">
        <span id={kindLabelId} className="text-[13px] text-muted-foreground">
          種類
        </span>
        <StrategyKindPicker
          aria-labelledby={kindLabelId}
          disabled={readOnly || saving}
          value={strategy.kind}
          onChange={(kind) => updateStrategy.mutate({ kind })}
        />
      </div>
    </section>
  )
}
