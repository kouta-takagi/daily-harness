import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { navigateTo } from '@/shared/lib/navigation'
import { Button } from '@/shared/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/ui/form'
import { Input } from '@/shared/ui/input'
import { useSignIn } from '../hooks/useSignIn'
import { signInSchema, type SignInValues } from '../lib/schema'

export function SignInForm() {
  const signIn = useSignIn()
  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  })

  function onSubmit(values: SignInValues) {
    signIn.mutate(values, {
      onSuccess: ({ redirect_url }) => navigateTo(redirect_url),
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <MutationFlashMessage isError={signIn.isError} error={signIn.error} reset={signIn.reset} />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>メールアドレス *</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="username" inputMode="email" maxLength={254} className="h-11 bg-card text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>パスワード *</FormLabel>
              <FormControl>
                <Input type="password" autoComplete="current-password" maxLength={72} className="h-11 bg-card text-base" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {/* 成功したらページごと移るので、移り終わるまで押せないままにする */}
        <Button
          type="submit"
          disabled={signIn.isPending || signIn.isSuccess}
          className="mt-1 min-h-13 rounded-xl text-[15px] font-bold"
        >
          ログイン
        </Button>
      </form>
    </Form>
  )
}
