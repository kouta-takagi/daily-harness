export const dailyReportKeys = {
  all: ['daily_reports'] as const,
  lists: () => [...dailyReportKeys.all, 'list'] as const,
  list: (from: string, to: string) => [...dailyReportKeys.lists(), from, to] as const,
  details: () => [...dailyReportKeys.all, 'detail'] as const,
  detail: (date: string) => [...dailyReportKeys.details(), date] as const,
  // 日報を書く画面と同時には出さないので、書いた時に無効化せず、開くたびに取り直す
  todoRecords: (todoId: number) => [...dailyReportKeys.all, 'todo_records', todoId] as const,
}
