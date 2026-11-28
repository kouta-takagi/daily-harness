import { X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'

type Props = {
  name: string
  // 書いた物(結果、メモ、評価、感想)があれば、外す前に確かめる
  confirmMessage: string | null
  disabled: boolean
  onRemove: () => void
}

// 日報の計画から、項目か戦略を外すボタン。やりたいことや戦略そのものは残る
export function RemoveButton({ name, confirmMessage, disabled, onRemove }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-label={`「${name}」を外す`}
        disabled={disabled}
        onClick={() => (confirmMessage === null ? onRemove() : setOpen(true))}
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted disabled:opacity-50"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>「{name}」を外しますか</DialogTitle>
            <DialogDescription className="whitespace-pre-line">{confirmMessage}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" className="min-h-11 rounded-[10px]">
                やめる
              </Button>
            </DialogClose>
            <Button
              type="button"
              onClick={() => {
                setOpen(false)
                onRemove()
              }}
              className="min-h-11 rounded-[10px] font-bold"
            >
              外す
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
