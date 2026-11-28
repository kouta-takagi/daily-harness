import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { navigateTo } from '@/shared/lib/navigation'
import { Button } from '@/shared/ui/button'
import { cn } from '@/shared/ui/cn'
import { useSignOut } from '../hooks/useSignOut'

type Props = {
  size?: 'default' | 'sm'
}

export function SignOutButton({ size = 'default' }: Props) {
  const signOut = useSignOut()

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        variant={size === 'sm' ? 'ghost' : 'outline'}
        disabled={signOut.isPending || signOut.isSuccess}
        onClick={() => signOut.mutate(undefined, { onSuccess: ({ redirect_url }) => navigateTo(redirect_url) })}
        className={cn('min-h-11 text-muted-foreground', size === 'sm' ? 'self-end text-xs' : 'w-full bg-card')}
      >
        ログアウト
      </Button>
      <MutationFlashMessage isError={signOut.isError} error={signOut.error} reset={signOut.reset} />
    </div>
  )
}
