import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { Input } from '@/shared/ui/input'
import { Switch } from '@/shared/ui/switch'
import { useCreateTodo } from '../hooks/useTodoMutations'
import { TODO_NAME_MAX, todoFormSchema, type TodoFormValues } from '../lib/schema'
import type { Todo, TodoGroup } from '../lib/types'
import { TodoGroupSelect } from './TodoGroupSelect'

type FormProps = {
  groups: TodoGroup[]
  defaultGroupId: number
  defaultName?: string
  onCreated?: (todo: Todo) => void
}

// 開く、閉じるを呼ぶ側が持つ時(日報の選ぶ一覧から開く時)は、ボタンを出さない
type Props = FormProps & {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function TodoCreateDialog({ open: controlledOpen, onOpenChange, ...formProps }: Props) {
  const [ownOpen, setOwnOpen] = useState(false)
  const controlled = controlledOpen !== undefined
  const open = controlled ? controlledOpen : ownOpen
  const setOpen = controlled ? (onOpenChange ?? (() => {})) : setOwnOpen

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!controlled && (
        <DialogTrigger asChild>
          <Button type="button" className="min-h-11 rounded-[10px] px-[18px] font-bold">
            ＋ やりたいことを登録
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>やりたいことを登録</DialogTitle>
          <DialogDescription className="sr-only">名前とグループを選んで登録します</DialogDescription>
        </DialogHeader>
        <TodoCreateForm {...formProps} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

// 窓を開くたびに作り直し、初期値を入れ直す
function TodoCreateForm({ groups, defaultGroupId, defaultName = '', onCreated, onDone }: FormProps & { onDone: () => void }) {
  const createTodo = useCreateTodo()
  const form = useForm<TodoFormValues>({
    resolver: zodResolver(todoFormSchema),
    defaultValues: { name: defaultName, todo_group_id: String(defaultGroupId), routine: false },
  })

  function onSubmit(values: TodoFormValues) {
    createTodo.mutate({ ...values, todo_group_id: Number(values.todo_group_id) }, {
      onSuccess: (todo) => {
        toast.success('やりたいことを登録しました')
        onCreated?.(todo)
        onDone()
      },
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <MutationFlashMessage isError={createTodo.isError} error={createTodo.error} reset={createTodo.reset} />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>名前 *</FormLabel>
              <FormControl>
                <Input autoComplete="off" maxLength={TODO_NAME_MAX} className="h-11 bg-card text-base" {...field} />
              </FormControl>
              <FormMessage />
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
        <FormField
          control={form.control}
          name="routine"
          render={({ field }) => (
            <FormItem className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <FormLabel>ルーチン</FormLabel>
                <span className="text-xs text-muted-foreground">「やった」にしても一覧に残る</span>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />
        <Button type="submit" disabled={createTodo.isPending} className="min-h-11 rounded-[10px] font-bold">
          登録する
        </Button>
      </form>
    </Form>
  )
}
