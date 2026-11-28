import { useMutation } from '@tanstack/react-query'
import { signOut } from '../lib/api'

export function useSignOut() {
  return useMutation({ mutationFn: signOut })
}
