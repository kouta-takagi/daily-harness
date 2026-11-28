import { useCallback, useEffect, useRef, useState } from 'react'
import type { ZodType } from 'zod'
import { useSaveStatus } from './useSaveStatus'

const IDLE_MS = 1_000

type Options = {
  value: string
  save: (value: string) => Promise<unknown>
  schema: ZodType<string>
}

// 文の欄の自動保存。打つのが1秒止まった時と、欄を離れた時に送る。
// 最後に保存できた値と違う時だけ送り、同じ欄は前の保存が終わってから送る(順が入れ替わって古い文が残らないように)。
// 保存に失敗しても書いた文は消さず、次に止まった時か離れた時に送り直す
export function useAutosaveText({ value, save, schema }: Options) {
  const { register } = useSaveStatus()
  const [draft, setDraft] = useState(value)
  const [serverValue, setServerValue] = useState(value)
  const [error, setError] = useState<string | null>(null)
  const draftRef = useRef(value)
  const savedRef = useRef(value)
  const queueRef = useRef<Promise<boolean>>(Promise.resolve(true))
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const saveRef = useRef(save)

  useEffect(() => {
    saveRef.current = save
  })

  // 保存済みの値が変わった時(取り直した時、別の端末で直した時)は、書きかけでなければ欄を合わせる
  if (value !== serverValue) {
    setServerValue(value)
    if (draft === serverValue) setDraft(value)
  }
  useEffect(() => {
    if (draftRef.current === savedRef.current) draftRef.current = value
    savedRef.current = value
  }, [value])

  const flush = useCallback(() => {
    clearTimeout(timerRef.current)
    queueRef.current = queueRef.current.then(async () => {
      const next = draftRef.current
      if (next === savedRef.current) return true
      const result = schema.safeParse(next)
      if (!result.success) {
        setError(result.error.issues[0].message)
        return false
      }
      setError(null)
      try {
        await saveRef.current(next)
        savedRef.current = next
        return true
      } catch {
        // 失敗は日報の画面の帯で知らせる
        return false
      }
    })
    return queueRef.current
  }, [schema])

  // 日付を移る前に送り直せるよう登録する。欄が消える時(別の画面へ移る時)は、残った文を送る
  useEffect(() => {
    const unregister = register({ isDirty: () => draftRef.current !== savedRef.current, flush })
    const timer = timerRef
    return () => {
      unregister()
      clearTimeout(timer.current)
      if (draftRef.current !== savedRef.current) void flush()
    }
  }, [register, flush])

  function change(next: string) {
    draftRef.current = next
    setDraft(next)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => void flush(), IDLE_MS)
  }

  return { draft, error, change, flush }
}
