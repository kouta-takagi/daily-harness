import { useQuery } from '@tanstack/react-query'
import { fetchDailyReport, fetchTodoRecords } from '../lib/api'
import { dailyReportKeys } from '../lib/queryKeys'
import { todayTodoMarks } from '../lib/todoRecords'
import { useToday } from './useToday'

export function useTodoRecords(todoId: number) {
  return useQuery({
    queryKey: dailyReportKeys.todoRecords(todoId),
    queryFn: () => fetchTodoRecords(todoId),
    enabled: Number.isInteger(todoId),
    // 無い id は、何度聞いても無い
    retry: false,
  })
}

// 今日の日報から、やりたいことの一覧に出す印を求める。日報の画面と同じキャッシュを使う
export function useTodayTodoMarks() {
  const today = useToday()
  return useQuery({
    queryKey: dailyReportKeys.detail(today),
    queryFn: () => fetchDailyReport(today),
    select: todayTodoMarks,
  })
}
