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
import { useArchiveTodo } from '../hooks/useTodoMutations'
import type { Todo } from '../lib/types'

type Props = {
  todo: Todo
  onArchived: () => void
}

// 画面からは戻せないので、しまう前に確かめる
export function ArchiveTodoButton({ todo, onArchived }: Props) {
  const [open, setOpen] = useState(false)
  const archiveTodo = useArchiveTodo(todo.id)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="min-h-11 rounded-[10px] bg-card px-4 text-muted-foreground">
          しまう
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>「{todo.name}」をしまいますか</DialogTitle>
          <DialogDescription className="whitespace-pre-line">
            {'一覧と、日報で選ぶ一覧から外れます。\n戻す画面はまだありません。'}
          </DialogDescription>
        </DialogHeader>
        <MutationFlashMessage isError={archiveTodo.isError} error={archiveTodo.error} reset={archiveTodo.reset} />
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="outline" className="min-h-11 rounded-[10px]">
              やめる
            </Button>
          </DialogClose>
          <Button
            type="button"
            disabled={archiveTodo.isPending}
            onClick={() => archiveTodo.mutate(undefined, { onSuccess: onArchived })}
            className="min-h-11 rounded-[10px] font-bold"
          >
            しまう
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
