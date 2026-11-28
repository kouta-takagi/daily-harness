import { useEffect, useState } from 'react'
import { todayDate } from '@/shared/lib/dates'

// 開いたままの画面で朝4時を過ぎても、画面に戻った時に今日を求め直す
export function useToday(): string {
  const [today, setToday] = useState(() => todayDate(new Date()))

  useEffect(() => {
    const recompute = () => {
      if (document.visibilityState === 'visible') setToday(todayDate(new Date()))
    }
    document.addEventListener('visibilitychange', recompute)
    window.addEventListener('focus', recompute)
    return () => {
      document.removeEventListener('visibilitychange', recompute)
      window.removeEventListener('focus', recompute)
    }
  }, [])

  return today
}
