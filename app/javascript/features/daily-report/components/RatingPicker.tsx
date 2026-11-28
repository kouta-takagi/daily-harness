import { cn } from '@/shared/ui/cn'

type Props = {
  label: string
  value: number | null
  tone: 'laser' | 'charge'
  disabled: boolean
  onChange: (value: number | null) => void
}

const RATINGS = [1, 2, 3, 4, 5]

// 評価の1〜5のボタン。押した数までを塗る。押してある数をもう一度押すと、空に戻す
export function RatingPicker({ label, value, tone, disabled, onChange }: Props) {
  return (
    <div role="group" aria-label={label} className="flex items-center gap-1">
      {RATINGS.map((rating) => {
        const filled = value !== null && rating <= value
        return (
          <button
            key={rating}
            type="button"
            aria-label={`評価 ${rating}`}
            aria-pressed={value === rating}
            disabled={disabled}
            onClick={() => onChange(value === rating ? null : rating)}
            className="flex min-h-11 flex-1 items-center justify-center disabled:cursor-wait md:min-h-9 md:max-w-[34px]"
          >
            <span
              aria-hidden="true"
              className={cn(
                'block h-6 w-full rounded-[4px] border',
                filled ? (tone === 'laser' ? 'border-laser bg-laser' : 'border-[#d9631e] bg-[#d9631e]') : 'border-[#cbd0d6] bg-card',
              )}
            />
          </button>
        )
      })}
      <span className="ml-2 min-w-12 text-[13px] text-muted-foreground">{value === null ? '未評価' : `${value} / 5`}</span>
    </div>
  )
}
