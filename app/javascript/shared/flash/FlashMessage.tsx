import { X } from 'lucide-react'

type Props = {
  messages: string[]
  onClose?: () => void
}

// エラーの帯。読み終わる前に消えると困るので、閉じるまで残す
export function FlashMessage({ messages, onClose }: Props) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive-background px-4 py-3 text-sm text-destructive"
    >
      <ul className="flex-1 space-y-1">
        {messages.map((message, index) => (
          <li key={`${index}-${message}`}>{message}</li>
        ))}
      </ul>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="閉じる"
          className="-m-3 inline-flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-destructive/10"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
