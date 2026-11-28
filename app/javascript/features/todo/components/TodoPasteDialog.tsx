import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { Textarea } from '@/shared/ui/textarea'
import { usePasteTodos } from '../hooks/useTodoMutations'
import { PASTE_TEXT_MAX, pasteSchema, type PasteFormValues } from '../lib/schema'
import type { TodoGroup } from '../lib/types'
import { TodoGroupSelect } from './TodoGroupSelect'

type Props = {
  groups: TodoGroup[]
  defaultGroupId: number
}

export function TodoPasteDialog({ groups, defaultGroupId }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="min-h-11 rounded-[10px] bg-card px-4">
          メモから貼り付けて登録
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>メモから貼り付けて登録</DialogTitle>
          <DialogDescription className="whitespace-pre-line">
            {'1行を1件として登録します。\n空の行は飛ばします。'}
          </DialogDescription>
        </DialogHeader>
        <TodoPasteForm groups={groups} defaultGroupId={defaultGroupId} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

// 窓を開くたびに作り直し、初期値を入れ直す
function TodoPasteForm({ groups, defaultGroupId, onDone }: Props & { onDone: () => void }) {
  const pasteTodos = usePasteTodos()
  const form = useForm<PasteFormValues>({
    resolver: zodResolver(pasteSchema),
    defaultValues: { text: '', todo_group_id: String(defaultGroupId) },
  })

  function onSubmit(values: PasteFormValues) {
    pasteTodos.mutate(
      { todoGroupId: Number(values.todo_group_id), text: values.text },
      {
        onSuccess: ({ count }) => {
          toast.success(`${count}件を登録しました`)
          onDone()
        },
      },
    )
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <MutationFlashMessage isError={pasteTodos.isError} error={pasteTodos.error} reset={pasteTodos.reset} />
        <FormField
          control={form.control}
          name="text"
          render={({ field }) => (
            <FormItem>
              <FormLabel>貼り付ける文 *</FormLabel>
              <FormControl>
                <Textarea autoComplete="off" maxLength={PASTE_TEXT_MAX} rows={8} className="max-h-[30svh] bg-card text-base" {...field} />
              </FormControl>
              <FormMessage className="whitespace-pre-line" />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="todo_group_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>グループ *</FormLabel>
              <FormControl>
                <TodoGroupSelect groups={groups} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={pasteTodos.isPending} className="min-h-11 rounded-[10px] font-bold">
          登録する
        </Button>
      </form>
    </Form>
  )
}
