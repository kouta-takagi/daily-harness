import { cn } from '@/shared/ui/cn'
import type { DailyReportResult } from '../lib/types'

const OPTIONS: { value: DailyReportResult; label: string; on: string }[] = [
  { value: 'done', label: 'やった', on: 'bg-[#1e7f4a] font-bold text-white' },
  { value: 'partial', label: '一部', on: 'bg-card font-bold text-[#8a5a00] shadow-[0_1px_2px_rgba(28,31,36,0.15)]' },
  { value: 'not_done', label: 'やらなかった', on: 'bg-card font-bold text-foreground shadow-[0_1px_2px_rgba(28,31,36,0.15)]' },
]

type Props = {
  label: string
  value: DailyReportResult | null
  disabled: boolean
  onChange: (value: DailyReportResult | null) => void
}

// 結果の3つのボタン。押してあるものをもう一度押すと、空に戻す
export function ResultPicker({ label, value, disabled, onChange }: Props) {
  return (
    <div role="group" aria-label={label} className="grid grid-cols-3 rounded-[10px] bg-muted p-[3px] md:inline-grid">
      {OPTIONS.map((option) => {
        const pressed = value === option.value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={pressed}
            disabled={disabled}
            onClick={() => onChange(pressed ? null : option.value)}
            className={cn(
              'min-h-11 rounded-[7px] px-3.5 text-[13px] whitespace-nowrap disabled:cursor-wait md:min-h-9',
              pressed ? option.on : 'text-[#4a525c]',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
