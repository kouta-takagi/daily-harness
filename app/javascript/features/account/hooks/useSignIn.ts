import { useMutation } from '@tanstack/react-query'
import { signIn } from '../lib/api'

export function useSignIn() {
  return useMutation({ mutationFn: signIn })
}
