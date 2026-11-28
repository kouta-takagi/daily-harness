import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/app/routes'
import { useTodoGroups } from '@/features/todo'
import { extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from '@/shared/flash/FlashMessage'
import { useDailyReport } from '../hooks/useDailyReport'
import { useCarryStrategiesOver } from '../hooks/useDailyReportMutations'
import { useSaveStatus } from '../hooks/useSaveStatus'
import { formatHeading, formatWeekLabel } from '@/shared/lib/dates'
import { splitTodos } from '../lib/report'
import type { DailyReport } from '../lib/types'
import { HighlightSection } from './HighlightSection'
import { NotesSection } from './NotesSection'
import { OthersSection } from './OthersSection'
import { SaveBar } from './SaveBar'
import { SaveStatusProvider } from './SaveStatusProvider'
import { StrategiesSection } from './StrategiesSection'
import { WeekStrip } from './WeekStrip'

// 1日分の日報の画面。計画(ハイライト、その他、戦略)と振り返り(結果、評価、感想、日記、感謝)を1画面で書く
export function DailyReportScreen({ date }: { date: string }) {
  return (
    <SaveStatusProvider date={date}>
      <DailyReportContent date={date} />
    </SaveStatusProvider>
  )
}

function DailyReportContent({ date }: { date: string }) {
  const navigate = useNavigate()
  const status = useSaveStatus()
  const report = useDailyReport(date)
  const groups = useTodoGroups()
  const carryOver = useCarryStrategiesOver(date)

  // 別の日を開いたら、上から見せる
  useEffect(() => {
    window.scrollTo?.(0, 0)
  }, [date])

  // 保存できていない文を送り直してから、その日の日報へ移る
  function open(target: string) {
    status.leave(() => navigate(ROUTES.dailyReport(target)))
  }

  function writeNextDay() {
    status.leave(() => carryOver.mutate(undefined, { onSuccess: (next) => navigate(ROUTES.dailyReport(next.date)) }))
  }

  return (
    <div className="flex flex-col gap-7 md:gap-9">
      <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-4">
        <div>
          <div className="text-xs text-muted-foreground md:text-[13px]">{formatWeekLabel(date)}</div>
          <h1 className="text-[28px] leading-tight font-bold md:mt-0.5 md:text-[40px]">{formatHeading(date)}</h1>
        </div>
        <WeekStrip date={date} onPick={open} />
      </div>

      {report.isError || groups.isError ? (
        <FlashMessage messages={extractErrorMessages(report.error ?? groups.error)} />
      ) : !report.data || !groups.data ? (
        <p className="text-sm text-muted-foreground">読み込んでいます</p>
      ) : (
        <ReportBody report={report.data} groupName={(id) => groups.data.find((group) => group.id === id)?.name} />
      )}

      <SaveBar isCarrying={carryOver.isPending} onNextDay={writeNextDay} />
    </div>
  )
}

function ReportBody({ report, groupName }: { report: DailyReport; groupName: (id: number) => string | undefined }) {
  const { highlight, others } = splitTodos(report)
  return (
    <>
      <HighlightSection report={report} highlight={highlight} groupName={groupName} />
      <OthersSection report={report} others={others} groupName={groupName} />
      <StrategiesSection report={report} />
      <NotesSection report={report} />
    </>
  )
}
