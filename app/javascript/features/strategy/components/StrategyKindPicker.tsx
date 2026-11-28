import type { ComponentProps } from 'react'
import { cn } from '@/shared/ui/cn'
import { STRATEGY_KINDS } from '../lib/kinds'
import type { StrategyKind } from '../lib/types'

type Props = Omit<ComponentProps<'div'>, 'onChange'> & {
  value: StrategyKind | ''
  onChange: (kind: StrategyKind) => void
  disabled?: boolean
}

// レーザーとチャージの2択。横並びの2つのボタン
export function StrategyKindPicker({ value, onChange, disabled = false, className, ...rest }: Props) {
  return (
    <div
      role="radiogroup"
      {...rest}
      className={cn('grid grid-cols-2 gap-1 rounded-[10px] bg-muted p-[3px] aria-invalid:ring-2 aria-invalid:ring-destructive', className)}
    >
      {STRATEGY_KINDS.map(({ kind, label }) => {
        const checked = value === kind
        return (
          <button
            key={kind}
            type="button"
            role="radio"
            aria-checked={checked}
            disabled={disabled}
            onClick={() => {
              if (!checked) onChange(kind)
            }}
            className={cn(
              'min-h-11 rounded-[7px] text-sm disabled:cursor-not-allowed disabled:opacity-60',
              checked
                ? cn('bg-card font-bold shadow-[0_1px_2px_rgba(28,31,36,0.15)]', kind === 'laser' ? 'text-laser' : 'text-charge')
                : 'text-muted-foreground',
            )}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
