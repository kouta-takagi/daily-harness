import { apiClient } from '@/shared/api/client'
import type { CompletedTodo, DailyReport, DailyReportDate, DailyReportResult, TodoRecord } from './types'

const base = (date: string) => `/api/daily_reports/${date}`

export type DailyReportChanges = Partial<Pick<DailyReport, 'diary' | 'gratitude'>>
export type ReportTodoChanges = Partial<{ result: DailyReportResult | null; memo: string }>
export type ReportStrategyChanges = Partial<{ rating: number | null; impression: string }>

export const fetchDailyReport = (date: string) => apiClient.get<DailyReport>(base(date))
export const fetchDailyReportDates = (from: string, to: string) =>
  apiClient.get<DailyReportDate[]>(`/api/daily_reports?${new URLSearchParams({ from, to })}`)
// 2台で別の項目を直しても消し合わないよう、変えた項目だけを送る
export const updateDailyReport = (date: string, changes: DailyReportChanges) =>
  apiClient.patch<DailyReport>(base(date), { daily_report: changes })

export const addReportTodo = (date: string, todoId: number, kind: 'highlight' | 'other') =>
  apiClient.post<DailyReport>(`${base(date)}/todos`, { daily_report_todo: { todo_id: todoId, kind } })
export const updateReportTodo = (date: string, id: number, changes: ReportTodoChanges) =>
  apiClient.patch<DailyReport>(`${base(date)}/todos/${id}`, { daily_report_todo: changes })
export const removeReportTodo = (date: string, id: number) => apiClient.delete<DailyReport>(`${base(date)}/todos/${id}`)
export const moveReportTodo = (date: string, id: number, direction: 'up' | 'down') =>
  apiClient.patch<DailyReport>(`${base(date)}/todos/${id}/position`, { direction })

export const addReportStrategy = (date: string, strategyId: number) =>
  apiClient.post<DailyReport>(`${base(date)}/strategies`, { daily_report_strategy: { strategy_id: strategyId } })
export const updateReportStrategy = (date: string, id: number, changes: ReportStrategyChanges) =>
  apiClient.patch<DailyReport>(`${base(date)}/strategies/${id}`, { daily_report_strategy: changes })
export const removeReportStrategy = (date: string, id: number) =>
  apiClient.delete<DailyReport>(`${base(date)}/strategies/${id}`)

export const carryStrategiesOver = (date: string) => apiClient.post<DailyReport>(`${base(date)}/next_day`)

export const fetchCompletedTodos = () => apiClient.get<CompletedTodo[]>('/api/completed_todos')
export const fetchTodoRecords = (todoId: number) => apiClient.get<TodoRecord[]>(`/api/todos/${todoId}/daily_report_todos`)
