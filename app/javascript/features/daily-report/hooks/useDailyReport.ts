import { useQuery } from '@tanstack/react-query'
import { fetchDailyReport, fetchDailyReportDates } from '../lib/api'
import { dailyReportKeys } from '../lib/queryKeys'

export function useDailyReport(date: string) {
  return useQuery({ queryKey: dailyReportKeys.detail(date), queryFn: () => fetchDailyReport(date) })
}

export function useDailyReportDates(from: string, to: string) {
  return useQuery({ queryKey: dailyReportKeys.list(from, to), queryFn: () => fetchDailyReportDates(from, to) })
}
