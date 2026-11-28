import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { navigateTo } from '@/shared/lib/navigation'
import { Button } from '@/shared/ui/button'
import { useSignOut } from '../hooks/useSignOut'

export function SignOutButton() {
  const signOut = useSignOut()

  return (
    <div className="flex flex-col items-end gap-2">
      <Button
        type="button"
        variant="outline"
        disabled={signOut.isPending || signOut.isSuccess}
        onClick={() => signOut.mutate(undefined, { onSuccess: ({ redirect_url }) => navigateTo(redirect_url) })}
        className="min-h-11 bg-card"
      >
        ログアウト
      </Button>
      <MutationFlashMessage isError={signOut.isError} error={signOut.error} reset={signOut.reset} />
    </div>
  )
}
