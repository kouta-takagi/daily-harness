import { useId, useState } from 'react'
import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { useUpdateStrategy } from '../hooks/useStrategyMutations'
import { STRATEGY_MEMO_MAX, strategyMemoSchema } from '../lib/schema'
import type { StrategyWithMemo } from '../lib/types'

type Props = {
  strategy: StrategyWithMemo
}

// 戦略メモ。欄を離れた時に保存する。
// 長い文を失わないよう、保存に失敗しても書いた文は残し、次に離れた時に送り直す
export function StrategyMemo({ strategy }: Props) {
  const updateStrategy = useUpdateStrategy(strategy.id)
  const headingId = useId()
  const [draft, setDraft] = useState(strategy.memo)
  const [syncedMemo, setSyncedMemo] = useState(strategy.memo)
  const [error, setError] = useState<string | null>(null)
  const readOnly = strategy.archived_at !== null

  // 保存済みの値が変わった時(別の端末で直して取り直した時など)は、書きかけでなければ欄を合わせる
  if (strategy.memo !== syncedMemo) {
    setSyncedMemo(strategy.memo)
    if (draft === syncedMemo) setDraft(strategy.memo)
  }

  function save() {
    const result = strategyMemoSchema.safeParse(draft)
    if (!result.success) {
      setError(result.error.issues[0].message)
      return
    }
    setError(null)
    if (draft !== strategy.memo) updateStrategy.mutate({ memo: draft })
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2.5">
      <h2 id={headingId} className="border-b border-foreground pb-2 text-lg font-bold">
        戦略メモ
      </h2>
      <MutationFlashMessage isError={updateStrategy.isError} error={updateStrategy.error} reset={updateStrategy.reset} />
      <textarea
        aria-labelledby={headingId}
        aria-invalid={error !== null}
        maxLength={STRATEGY_MEMO_MAX}
        disabled={readOnly}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        placeholder={readOnly ? undefined : '感想から分かったことを書く'}
        className="field-sizing-content min-h-64 w-full resize-none rounded-lg bg-card bg-[repeating-linear-gradient(transparent_0,transparent_31px,var(--border)_31px,var(--border)_32px)] bg-local px-3.5 py-1 text-base leading-8 md:text-[15px] text-foreground outline-none placeholder:text-faint focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed aria-invalid:ring-2 aria-invalid:ring-destructive"
      />
      {error && <span className="text-sm text-destructive">{error}</span>}
    </section>
  )
}
