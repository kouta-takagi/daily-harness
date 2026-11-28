import { createContext, useContext } from 'react'

// 保存できていない文の欄。日付を移る前に、送り直すために集める
export type UnsavedEntry = {
  isDirty: () => boolean
  flush: () => Promise<boolean>
}

export type SaveStatus = {
  savedAt: Date | null
  errors: string[] | null
  saved: () => void
  failed: (error: unknown) => void
  dismiss: () => void
  register: (entry: UnsavedEntry) => () => void
  // 保存できていない文を送り直してから移る。送れなければ、移るかを確かめる
  leave: (go: () => void) => void
}

export const SaveStatusContext = createContext<SaveStatus | null>(null)

export function useSaveStatus(): SaveStatus {
  const status = useContext(SaveStatusContext)
  if (status === null) throw new Error('日報の画面の外では、保存の状態を使えません')
  return status
}
