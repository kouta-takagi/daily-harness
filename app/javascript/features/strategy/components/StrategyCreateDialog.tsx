import { zodResolver } from '@hookform/resolvers/zod'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { Input } from '@/shared/ui/input'
import { useCreateStrategy } from '../hooks/useStrategyMutations'
import { STRATEGY_NAME_MAX, strategyFormSchema, type StrategyFormInput, type StrategyFormValues } from '../lib/schema'
import type { StrategyKind, StrategyWithMemo } from '../lib/types'
import { StrategyKindPicker } from './StrategyKindPicker'

type FormProps = {
  defaultName?: string
  defaultKind?: StrategyKind
  onCreated?: (strategy: StrategyWithMemo) => void
}

// 開く、閉じるを呼ぶ側が持つ時(日報の選ぶ一覧から開く時)は、ボタンを出さない
type Props = FormProps & {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function StrategyCreateDialog({ open: controlledOpen, onOpenChange, ...formProps }: Props) {
  const [ownOpen, setOwnOpen] = useState(false)
  const controlled = controlledOpen !== undefined
  const open = controlled ? controlledOpen : ownOpen
  const setOpen = controlled ? (onOpenChange ?? (() => {})) : setOwnOpen

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!controlled && (
        <DialogTrigger asChild>
          <Button type="button" className="min-h-11 rounded-[10px] px-[18px] font-bold">
            ＋ 戦略を登録
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>戦略を登録</DialogTitle>
          <DialogDescription className="sr-only">名前を入力し、種類を選んで登録します</DialogDescription>
        </DialogHeader>
        <StrategyCreateForm {...formProps} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

// 窓を開くたびに作り直し、初期値を入れ直す
function StrategyCreateForm({ defaultName = '', defaultKind, onCreated, onDone }: FormProps & { onDone: () => void }) {
  const createStrategy = useCreateStrategy()
  const kindLabelId = useId()
  const form = useForm<StrategyFormInput, unknown, StrategyFormValues>({
    resolver: zodResolver(strategyFormSchema),
    defaultValues: { name: defaultName, kind: defaultKind ?? '' },
  })

  function onSubmit(values: StrategyFormValues) {
    createStrategy.mutate(values, {
      onSuccess: (strategy) => {
        toast.success('戦略を登録しました')
        onCreated?.(strategy)
        onDone()
      },
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <MutationFlashMessage isError={createStrategy.isError} error={createStrategy.error} reset={createStrategy.reset} />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>名前 *</FormLabel>
              <FormControl>
                <Input autoComplete="off" maxLength={STRATEGY_NAME_MAX} className="h-11 bg-card text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="kind"
          render={({ field }) => (
            <FormItem>
              <FormLabel id={kindLabelId}>種類 *</FormLabel>
              <FormControl>
                <StrategyKindPicker aria-labelledby={kindLabelId} value={field.value} onChange={field.onChange} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={createStrategy.isPending} className="min-h-11 rounded-[10px] font-bold">
          登録する
        </Button>
      </form>
    </Form>
  )
}
