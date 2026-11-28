import { useMutation, useQueryClient } from '@tanstack/react-query'
import { strategyKeys } from '@/features/strategy'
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
import { addDays } from '@/shared/lib/dates'
import { dailyReportKeys } from '../lib/queryKeys'
import type { DailyReport } from '../lib/types'
import { useSaveStatus } from './useSaveStatus'

// 返事が届く順は、送った順や書いた順と同じとは限らない。
// 同じ日に書き込みが重なった時は、途中の返事でキャッシュを置き換えず、最後の1つが終わった時に取り直す
const overlappedDates = new Set<string>()

// 書く API は日報全体を返すので、重なっていなければ日報のキャッシュをそれで置き換える
function useWriteDailyReport<V>(
  date: string,
  mutationFn: (variables: V) => Promise<DailyReport>,
  touchesTodos: (variables: V) => boolean = () => false,
  touchesStrategyUsage = false,
) {
  const queryClient = useQueryClient()
  const status = useSaveStatus()
  const mutationKey = dailyReportKeys.detail(date)
  return useMutation({
    mutationKey,
    mutationFn,
    onSuccess: (report, variables) => {
      // 今終わったこの書き込みも、まだ数に入っている
      if (queryClient.isMutating({ mutationKey }) > 1) overlappedDates.add(date)
      else if (!overlappedDates.has(date)) queryClient.setQueryData(dailyReportKeys.detail(report.date), report)
      // 週の帯の点は、日報ができた時に変わる
      void queryClient.invalidateQueries({ queryKey: dailyReportKeys.lists() })
      // 項目の結果で完了が変わり、やりたいことの一覧に出るものが変わる
      if (touchesTodos(variables)) void queryClient.invalidateQueries({ queryKey: todoKeys.lists() })
      // 評価と感想で、戦略の一覧の数と、戦略の詳細の記録が変わる
      if (touchesStrategyUsage) void queryClient.invalidateQueries({ queryKey: strategyKeys.all })
      status.saved()
    },
    onError: status.failed,
    // 重なった書き込みの最後の1つが終わったら、成功でも失敗でも取り直す
    onSettled: () => {
      if (queryClient.isMutating({ mutationKey }) <= 1 && overlappedDates.delete(date)) {
        void queryClient.invalidateQueries({ queryKey: mutationKey })
      }
    },
  })
}

const always = () => true

export const useUpdateDailyReport = (date: string) =>
  useWriteDailyReport(date, (changes: DailyReportChanges) => updateDailyReport(date, changes))

export const useAddReportTodo = (date: string) =>
  useWriteDailyReport(
    date,
    ({ todoId, kind }: { todoId: number; kind: 'highlight' | 'other' }) => addReportTodo(date, todoId, kind),
    always,
  )

// メモだけを送る時は、完了が変わらないので、やりたいことの一覧を取り直さない
export const useUpdateReportTodo = (date: string, id: number) =>
  useWriteDailyReport(date, (changes: ReportTodoChanges) => updateReportTodo(date, id, changes), (changes) => 'result' in changes)

export const useRemoveReportTodo = (date: string, id: number) => useWriteDailyReport(date, () => removeReportTodo(date, id), always)

export const useMoveReportTodo = (date: string, id: number) =>
  useWriteDailyReport(date, (direction: 'up' | 'down') => moveReportTodo(date, id, direction))

export const useAddReportStrategy = (date: string) =>
  useWriteDailyReport(date, (strategyId: number) => addReportStrategy(date, strategyId))

export const useUpdateReportStrategy = (date: string, id: number) =>
  useWriteDailyReport(date, (changes: ReportStrategyChanges) => updateReportStrategy(date, id, changes), undefined, true)

export const useRemoveReportStrategy = (date: string, id: number) =>
  useWriteDailyReport(date, () => removeReportStrategy(date, id), undefined, true)

// 返事は次の日の日報なので、表示中の日の書き込みとは重ならない
export const useCarryStrategiesOver = (date: string) => useWriteDailyReport(addDays(date, 1), () => carryStrategiesOver(date))
