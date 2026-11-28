import { apiClient } from '@/shared/api/client'
import type { SignInValues } from './schema'
import type { RedirectResponse } from './types'

export function signIn(values: SignInValues) {
  return apiClient.post<RedirectResponse>('/api/session', { user: values })
}

export function signOut() {
  return apiClient.delete<RedirectResponse>('/api/session')
}
