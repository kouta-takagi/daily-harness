import type { Strategy } from '@/features/strategy'
import type { Todo } from '@/features/todo'

export type DailyReportResult = 'done' | 'partial' | 'not_done'

export type ReportTodo = {
  id: number
  kind: 'highlight' | 'other'
  position: number
  result: DailyReportResult | null
  memo: string
  todo: Todo
}

export type ReportStrategy = {
  id: number
  rating: number | null
  impression: string
  // use_count は、その戦略の評価がある日の数(過去の感想の件数)
  strategy: Strategy & { use_count: number }
}

// id が null の日報は、まだ作っていない(何も入れていない日)
export type DailyReport = {
  id: number | null
  date: string
  diary: string
  gratitude: string
  todos: ReportTodo[]
  strategies: ReportStrategy[]
  previous: { date: string; todos: Todo[] } | null
}

export type DailyReportDate = {
  date: string
}

// やりたいことの詳細に出す、日報での記録の1行
export type TodoRecord = {
  id: number
  date: string
  result: DailyReportResult | null
  memo: string
}
