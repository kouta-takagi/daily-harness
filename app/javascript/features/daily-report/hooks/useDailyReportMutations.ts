import { useMutation, useQueryClient } from '@tanstack/react-query'
import { todoKeys } from '@/features/todo'
import {
  addReportStrategy,
  addReportTodo,
  carryStrategiesOver,
  moveReportTodo,
  removeReportStrategy,
  removeReportTodo,
  updateDailyReport,
  updateReportStrategy,
  updateReportTodo,
  type DailyReportChanges,
  type ReportStrategyChanges,
  type ReportTodoChanges,
} from '../lib/api'
import { dailyReportKeys } from '../lib/queryKeys'
import type { DailyReport } from '../lib/types'
import { useSaveStatus } from './useSaveStatus'

// 書く API は日報全体を返すので、日報のキャッシュはそれで置き換える
function useWriteDailyReport<V>(mutationFn: (variables: V) => Promise<DailyReport>, { touchesTodos = false } = {}) {
  const queryClient = useQueryClient()
  const status = useSaveStatus()
  return useMutation({
    mutationFn,
    onSuccess: (report) => {
      queryClient.setQueryData(dailyReportKeys.detail(report.date), report)
      // 週の帯の点は、日報ができた時に変わる
      void queryClient.invalidateQueries({ queryKey: dailyReportKeys.lists() })
      // 項目の結果で完了が変わり、やりたいことの一覧に出るものが変わる
      if (touchesTodos) void queryClient.invalidateQueries({ queryKey: todoKeys.lists() })
      status.saved()
    },
    onError: status.failed,
  })
}

export const useUpdateDailyReport = (date: string) =>
  useWriteDailyReport((changes: DailyReportChanges) => updateDailyReport(date, changes))

export const useAddReportTodo = (date: string) =>
  useWriteDailyReport(({ todoId, kind }: { todoId: number; kind: 'highlight' | 'other' }) => addReportTodo(date, todoId, kind), {
    touchesTodos: true,
  })

export const useUpdateReportTodo = (date: string, id: number) =>
  useWriteDailyReport((changes: ReportTodoChanges) => updateReportTodo(date, id, changes), { touchesTodos: true })

export const useRemoveReportTodo = (date: string, id: number) =>
  useWriteDailyReport(() => removeReportTodo(date, id), { touchesTodos: true })

export const useMoveReportTodo = (date: string, id: number) =>
  useWriteDailyReport((direction: 'up' | 'down') => moveReportTodo(date, id, direction))

export const useAddReportStrategy = (date: string) => useWriteDailyReport((strategyId: number) => addReportStrategy(date, strategyId))

export const useUpdateReportStrategy = (date: string, id: number) =>
  useWriteDailyReport((changes: ReportStrategyChanges) => updateReportStrategy(date, id, changes))

export const useRemoveReportStrategy = (date: string, id: number) => useWriteDailyReport(() => removeReportStrategy(date, id))

export const useCarryStrategiesOver = (date: string) => useWriteDailyReport(() => carryStrategiesOver(date))
