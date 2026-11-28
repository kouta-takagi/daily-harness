import { daysBetween, formatMonthDay } from '@/shared/lib/dates'
import type { StrategyUsageRecord, StrategyUsageSummary } from './types'

const CHART_SIZE = 30

const formatRating = (rating: number) => rating.toFixed(1)

export const averageLabel = (rating: number) => `平均 ${formatRating(rating)}`

export function lastUsedLabel(lastUsedOn: string | null, today: string): string {
  if (lastUsedOn === null) return 'まだ使っていない'
  const days = daysBetween(lastUsedOn, today)
  if (days === 0) return '今日使った'
  // 未来の日の日報にも評価を付けられるので、何日前と言えない日は日付で出す
  if (days < 0) return `${formatMonthDay(lastUsedOn)}に使った`
  return `${days}日前に使った`
}

export function usageSummary(usage: StrategyUsageSummary, today: string): string {
  if (usage.use_count === 0 || usage.average_rating === null || usage.last_used_on === null) return 'まだ使っていない'
  const last = usage.last_used_on === today ? '今日' : ` ${formatMonthDay(usage.last_used_on)}`
  return `${usage.use_count} 回使い、平均の評価は ${formatRating(usage.average_rating)}。最後は${last}`
}

// 新しい順の記録から、グラフに描く直近の回を、古い順にして返す
export function chartRecords(records: StrategyUsageRecord[]): StrategyUsageRecord[] {
  return records.slice(0, CHART_SIZE).reverse()
}
