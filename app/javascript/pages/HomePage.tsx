import { DailyReportScreen, useToday } from '@/features/daily-report'

// 今日の日報。朝4時より前なら前の日を開く
export function HomePage() {
  const today = useToday()
  return <DailyReportScreen key={today} date={today} />
}
