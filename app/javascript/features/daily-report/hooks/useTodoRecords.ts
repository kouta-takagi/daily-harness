import { useQuery } from '@tanstack/react-query'
import { todoKeys } from '@/features/todo'
import { fetchCompletedTodos, fetchTodoRecords } from '../lib/api'
import { dailyReportKeys } from '../lib/queryKeys'
import { todayTodoMarks } from '../lib/todoRecords'
import { useDailyReport } from './useDailyReport'
import { useToday } from './useToday'

export function useCompletedTodos() {
  return useQuery({ queryKey: todoKeys.completedList(), queryFn: fetchCompletedTodos })
}

export function useTodoRecords(todoId: number) {
  return useQuery({
    queryKey: dailyReportKeys.todoRecords(todoId),
    queryFn: () => fetchTodoRecords(todoId),
    enabled: Number.isInteger(todoId),
    // 無い id は、何度聞いても無い
    retry: false,
  })
}

// 今日の日報から、やりたいことの一覧に出す印を求める
export function useTodayTodoMarks() {
  const report = useDailyReport(useToday())
  return { ...report, data: report.data && todayTodoMarks(report.data) }
}
