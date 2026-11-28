import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/ui/dialog'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  searchLabel: string
  query: string
  onQueryChange: (query: string) => void
  createLabel: string
  onCreate: () => void
  children: ReactNode
}

// 選ぶ一覧の窓の枠。上に探す欄、下に「＋ 新しい…を登録」
export function PickerShell({ open, onOpenChange, title, searchLabel, query, onQueryChange, createLabel, onCreate, children }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-2 bg-card p-4 pt-5">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">一覧から選ぶか、探す欄に名前を入れて新しく登録します</DialogDescription>
        </DialogHeader>
        <label className="mt-1 mb-1.5 flex items-center gap-2 rounded-lg border px-2.5">
          <Search className="size-4 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            aria-label={searchLabel}
            placeholder="探すか、新しい名前を入れる"
            autoComplete="off"
            maxLength={100}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className="flex-1 bg-transparent py-2.5 text-base outline-none md:text-sm"
          />
        </label>
        <div className="flex max-h-[50svh] flex-col gap-0.5 overflow-y-auto">{children}</div>
        <button
          type="button"
          onClick={onCreate}
          className="mt-1 min-h-11 border-t border-divider px-2 pt-2 text-left text-sm font-medium text-link"
        >
          {createLabel}
        </button>
      </DialogContent>
    </Dialog>
  )
}

export function PickerHeading({ tone = 'muted', children }: { tone?: 'muted' | 'previous'; children: ReactNode }) {
  return <div className={tone === 'previous' ? 'px-2 pt-2 pb-1 text-xs font-bold text-[#a1460c]' : 'px-2 pt-2.5 pb-1 text-xs font-bold text-muted-foreground'}>{children}</div>
}

export function PickerOption({ onClick, disabled, children }: { onClick: () => void; disabled: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 text-left text-sm text-foreground hover:bg-accent disabled:cursor-wait"
    >
      {children}
    </button>
  )
}

export function PickerEmpty({ children }: { children: ReactNode }) {
  return <p className="px-2 py-4 text-center text-sm text-muted-foreground">{children}</p>
}
