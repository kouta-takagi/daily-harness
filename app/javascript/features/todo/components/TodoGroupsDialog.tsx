import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type KeyboardEvent } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { Input } from '@/shared/ui/input'
import { useCreateTodoGroup, useUpdateTodoGroup } from '../hooks/useTodoGroupMutations'
import { TODO_GROUP_NAME_MAX, todoGroupNameSchema } from '../lib/schema'
import type { TodoGroup } from '../lib/types'

type Props = {
  groups: TodoGroup[]
}

export function TodoGroupsDialog({ groups }: Props) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="min-h-11 rounded-[10px] bg-card px-4">
          グループを編集
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>グループを編集</DialogTitle>
          <DialogDescription>名前は、欄から離れると保存します。</DialogDescription>
        </DialogHeader>
        <GroupNames groups={groups} />
        <AddGroupForm />
      </DialogContent>
    </Dialog>
  )
}

function GroupNames({ groups }: Props) {
  const updateGroup = useUpdateTodoGroup()

  return (
    <div className="flex flex-col gap-3">
      <MutationFlashMessage isError={updateGroup.isError} error={updateGroup.error} reset={updateGroup.reset} />
      <ul className="flex flex-col gap-2">
        {groups.map((group) => (
          <li key={group.id}>
            {/* 保存した名前が変わったら作り直し、欄の値を合わせる */}
            <GroupNameField
              key={group.name}
              group={group}
              onSave={(name, revert) => updateGroup.mutate({ id: group.id, name }, { onError: revert })}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

type GroupNameFieldProps = {
  group: TodoGroup
  onSave: (name: string, revert: () => void) => void
}

function GroupNameField({ group, onSave }: GroupNameFieldProps) {
  const [draft, setDraft] = useState(group.name)
  const [error, setError] = useState<string | null>(null)

  function save() {
    const result = todoGroupNameSchema.safeParse(draft)
    if (!result.success) {
      setError(result.error.issues[0].message)
      return
    }
    setError(null)
    setDraft(result.data)
    if (result.data !== group.name) onSave(result.data, () => setDraft(group.name))
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') event.currentTarget.blur()
  }

  return (
    <div className="flex flex-col gap-1">
      <Input
        aria-label={`${group.name}の名前`}
        aria-invalid={error !== null}
        autoComplete="off"
        maxLength={TODO_GROUP_NAME_MAX}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        onKeyDown={onKeyDown}
        className="h-11 bg-card text-base"
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}

const addGroupSchema = z.object({ name: todoGroupNameSchema })
type AddGroupValues = z.infer<typeof addGroupSchema>

function AddGroupForm() {
  const createGroup = useCreateTodoGroup()
  const form = useForm<AddGroupValues>({
    resolver: zodResolver(addGroupSchema),
    defaultValues: { name: '' },
  })

  function onSubmit({ name }: AddGroupValues) {
    createGroup.mutate(name, {
      onSuccess: () => {
        toast.success('グループを足しました')
        form.reset()
      },
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3 border-t pt-4">
        <MutationFlashMessage isError={createGroup.isError} error={createGroup.error} reset={createGroup.reset} />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>新しいグループ</FormLabel>
              <div className="flex gap-2">
                <FormControl>
                  <Input autoComplete="off" maxLength={TODO_GROUP_NAME_MAX} className="h-11 bg-card text-base" {...field} />
                </FormControl>
                <Button type="submit" disabled={createGroup.isPending} className="min-h-11 shrink-0 rounded-[10px] font-bold">
                  足す
                </Button>
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </form>
    </Form>
  )
}
