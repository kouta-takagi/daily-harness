export const dailyReportKeys = {
  all: ['daily_reports'] as const,
  lists: () => [...dailyReportKeys.all, 'list'] as const,
  list: (from: string, to: string) => [...dailyReportKeys.lists(), from, to] as const,
  details: () => [...dailyReportKeys.all, 'detail'] as const,
  detail: (date: string) => [...dailyReportKeys.details(), date] as const,
  todoRecords: (todoId: number) => [...dailyReportKeys.all, 'todo_records', todoId] as const,
}
