import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApiError, extractErrorMessages } from '@/shared/api/client'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog'
import { SaveStatusContext, type SaveStatus, type UnsavedEntry } from '../hooks/useSaveStatus'
import { dailyReportKeys } from '../lib/queryKeys'

const REMOVED_ROW_MESSAGE = '外した行は直せません。'
const REFETCHED_MESSAGE = '日報を取り直しました。'

type Props = {
  date: string
  children: ReactNode
}

// 日報の画面の保存の状態。最後に保存した時刻、失敗の帯、保存できていない文の欄をまとめて持つ
export function SaveStatusProvider({ date, children }: Props) {
  const queryClient = useQueryClient()
  const [savedAt, setSavedAt] = useState<Date | null>(null)
  const [errors, setErrors] = useState<string[] | null>(null)
  const [pendingLeave, setPendingLeave] = useState<(() => void) | null>(null)
  const entries = useRef(new Set<UnsavedEntry>())

  const saved = useCallback(() => {
    setSavedAt(new Date())
    setErrors(null)
  }, [])

  // 古い画面から書いた(外した行を直した、しまった物を足した、など)時は、日報を取り直して今の中身を見せる
  const failed = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && (error.status === 404 || error.status === 422)) {
        void queryClient.invalidateQueries({ queryKey: dailyReportKeys.detail(date) })
        setErrors(error.status === 404 ? [REMOVED_ROW_MESSAGE, REFETCHED_MESSAGE] : [...error.messages, REFETCHED_MESSAGE])
        return
      }
      setErrors(extractErrorMessages(error))
    },
    [queryClient, date],
  )

  const dismiss = useCallback(() => setErrors(null), [])

  const register = useCallback((entry: UnsavedEntry) => {
    entries.current.add(entry)
    return () => {
      entries.current.delete(entry)
    }
  }, [])

  const leave = useCallback((go: () => void) => {
    const dirty = [...entries.current].filter((entry) => entry.isDirty())
    void Promise.all(dirty.map((entry) => entry.flush())).then((results) => {
      if (results.every(Boolean)) go()
      else setPendingLeave(() => go)
    })
  }, [])

  // ページを離れる時(閉じる、開き直す)は、ブラウザの確かめを出す
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if ([...entries.current].some((entry) => entry.isDirty())) event.preventDefault()
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [])

  const status = useMemo<SaveStatus>(
    () => ({ savedAt, errors, saved, failed, dismiss, register, leave }),
    [savedAt, errors, saved, failed, dismiss, register, leave],
  )

  return (
    <SaveStatusContext.Provider value={status}>
      {children}
      <LeaveDialog
        open={pendingLeave !== null}
        onStay={() => setPendingLeave(null)}
        onLeave={() => {
          pendingLeave?.()
          setPendingLeave(null)
        }}
      />
    </SaveStatusContext.Provider>
  )
}

function LeaveDialog({ open, onStay, onLeave }: { open: boolean; onStay: () => void; onLeave: () => void }) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onStay()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>保存できていない文があります</DialogTitle>
          <DialogDescription className="whitespace-pre-line">
            {'このまま移ると、保存できていない文は消えます。\nとどまると、もう一度保存を試せます。'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onStay} className="min-h-11 rounded-[10px]">
            とどまる
          </Button>
          <Button type="button" onClick={onLeave} className="min-h-11 rounded-[10px] font-bold">
            移る
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

