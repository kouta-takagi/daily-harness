import { Link, useParams } from 'react-router'
import { ROUTES } from '@/app/routes'
import { DailyReportScreen, isIsoDate } from '@/features/daily-report'

function NotFound() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">見つかりません</h1>
      <Link to={ROUTES.home} className="inline-flex min-h-11 items-center self-start text-sm text-link no-underline">
        ‹ 今日の日報
      </Link>
    </div>
  )
}

// 日付を指した日報。過去の日も未来の日も開いて書ける
export function DailyReportPage() {
  const date = useParams().date ?? ''
  if (!isIsoDate(date)) return <NotFound />
  return <DailyReportScreen key={date} date={date} />
}
