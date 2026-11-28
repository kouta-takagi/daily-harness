import { formatMonthDay } from '@/shared/lib/dates'
import { splitTodos } from './report'
import type { DailyReport, DailyReportResult, TodoRecord } from './types'

const SHORT_RESULT: Record<DailyReportResult, string> = { done: 'やった', partial: '一部', not_done: 'やらなかった' }

// 記録は日付の新しい順に並んでいる。選んだことが無ければ null
export function todoRecordSummary(records: TodoRecord[]): string | null {
  const [latest] = records
  if (!latest) return null
  const doneCount = records.filter((record) => record.result === 'done').length
  const latestResult = latest.result ? `(${SHORT_RESULT[latest.result]})` : ''
  return `${records.length} 回選び、${doneCount} 回やった。最後は ${formatMonthDay(latest.date)}${latestResult}`
}

export type TodayTodoMarks = {
  highlightTodoId: number | null
  missedTodoIds: number[]
}

// やりたいことの一覧に出す印。前回の日報の「やらなかった」「一部」は、日報の画面の「前回やらなかった」と同じもの
export function todayTodoMarks(today: DailyReport): TodayTodoMarks {
  return {
    highlightTodoId: splitTodos(today).highlight?.todo.id ?? null,
    missedTodoIds: (today.previous?.todos ?? []).map((todo) => todo.id),
  }
}
