import { useState } from 'react'
import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'

type Props = {
  todoName: string
  isPending: boolean
  isError: boolean
  error: unknown
  reset: () => void
  onConfirm: () => void
}

// 画面からは戻せないので、しまう前に確かめる。
// しまうとこのボタンは消えるので、保存と保存の後の処理は、消えない親が持つ
export function ArchiveTodoButton({ todoName, isPending, isError, error, reset, onConfirm }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="min-h-11 rounded-[10px] bg-card px-4 text-muted-foreground">
          しまう
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>「{todoName}」をしまいますか</DialogTitle>
          <DialogDescription className="whitespace-pre-line">
            {'一覧と、日報で選ぶ一覧から外れます。\n戻す画面はまだありません。'}
          </DialogDescription>
        </DialogHeader>
        <MutationFlashMessage isError={isError} error={error} reset={reset} />
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" className="min-h-11 rounded-[10px]">
              やめる
            </Button>
          </DialogClose>
          <Button type="button" disabled={isPending} onClick={onConfirm} className="min-h-11 rounded-[10px] font-bold">
            しまう
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
