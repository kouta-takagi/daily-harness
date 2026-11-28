import { useState, type KeyboardEvent } from 'react'
import type { z } from 'zod'
import { Input } from '@/shared/ui/input'

type Props = {
  name: string
  disabled: boolean
  schema: z.ZodType<string>
  maxLength: number
  onSave: (name: string, revert: () => void) => void
}

// 詳細で、欄を離れた時か Enter で保存する名前の欄。
// 保存した名前が変わったら作り直して、欄の値を合わせる(呼ぶ側で key に名前を渡す)
export function NameField({ name, disabled, schema, maxLength, onSave }: Props) {
  const [draft, setDraft] = useState(name)
  const [error, setError] = useState<string | null>(null)

  function save() {
    const result = schema.safeParse(draft)
    if (!result.success) {
      setError(result.error.issues[0].message)
      return
    }
    setError(null)
    setDraft(result.data)
    if (result.data !== name) onSave(result.data, () => setDraft(name))
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') event.currentTarget.blur()
  }

  return (
    <label className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
      名前
      <Input
        aria-invalid={error !== null}
        autoComplete="off"
        maxLength={maxLength}
        disabled={disabled}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        onKeyDown={onKeyDown}
        className="h-11 bg-card text-base text-foreground"
      />
      {error && <span className="text-sm text-destructive">{error}</span>}
    </label>
  )
}
