import type { ZodType } from 'zod'
import { cn } from '@/shared/ui/cn'
import { useAutosaveText } from '../hooks/useAutosaveText'

type Props = {
  label: string
  value: string
  maxLength: number
  schema: ZodType<string>
  save: (value: string) => Promise<unknown>
  placeholder?: string
  multiline?: boolean
  lined?: boolean
  className?: string
}

// ボタンを押さずに保存する文の欄。メモは1行、感想、日記、感謝は複数行
export function AutosaveText({ label, value, maxLength, schema, save, placeholder, multiline = false, lined = false, className }: Props) {
  const { draft, error, change, flush } = useAutosaveText({ value, save, schema })
  const shared = {
    'aria-label': label,
    'aria-invalid': error !== null,
    maxLength,
    value: draft,
    placeholder,
    onBlur: () => void flush(),
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1', className)}>
      {multiline ? (
        <textarea
          {...shared}
          onChange={(event) => change(event.target.value)}
          className={cn(
            'field-sizing-content w-full resize-none rounded-lg bg-card px-3.5 py-1 text-base text-foreground outline-none placeholder:text-faint focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:ring-2 aria-invalid:ring-destructive md:text-[15px]',
            lined
              ? 'min-h-40 bg-[repeating-linear-gradient(transparent_0,transparent_31px,var(--border)_31px,var(--border)_32px)] bg-local leading-8'
              : 'min-h-16 py-2 leading-relaxed md:text-[13px]',
          )}
        />
      ) : (
        <input
          {...shared}
          type="text"
          autoComplete="off"
          onChange={(event) => change(event.target.value)}
          className="min-h-11 w-full border-b border-dashed border-[#cbd0d6] bg-transparent px-0.5 text-base text-foreground outline-none placeholder:text-[#8a929c] focus-visible:border-ring aria-invalid:border-destructive md:min-h-9 md:text-[13px]"
        />
      )}
      {error && <span className="text-sm text-destructive">{error}</span>}
    </div>
  )
}
