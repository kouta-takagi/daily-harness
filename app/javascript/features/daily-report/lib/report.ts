import type { DailyReport, ReportStrategy, ReportTodo } from './types'

export function splitTodos(report: DailyReport): { highlight: ReportTodo | null; others: ReportTodo[] } {
  return {
    highlight: report.todos.find((item) => item.kind === 'highlight') ?? null,
    others: report.todos.filter((item) => item.kind === 'other'),
  }
}

// 外す前に確かめるかどうか。書いた物が1つでもあれば確かめる
export function hasTodoRecord(item: ReportTodo): boolean {
  return item.result !== null || item.memo !== ''
}

export function hasStrategyRecord(item: ReportStrategy): boolean {
  return item.rating !== null || item.impression !== ''
}
