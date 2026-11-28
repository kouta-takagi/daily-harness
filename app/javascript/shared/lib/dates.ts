// 日報の日付(YYYY-MM-DD の文字列)を扱う。どれも端末の時刻帯に左右されないよう、UTC の暦で計算する

const HOUR_MS = 3_600_000
const DAY_MS = 24 * HOUR_MS
// 日本時間(+9時間に固定)の朝4時で日付を切り替える
const JST_OFFSET_MS = 9 * HOUR_MS
const DAY_START_MS = 4 * HOUR_MS
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
const DAY_OF_WEEK = ['日', '月', '火', '水', '木', '金', '土']

const pad = (value: number) => String(value).padStart(2, '0')

function toIsoDate(utc: Date): string {
  return `${utc.getUTCFullYear()}-${pad(utc.getUTCMonth() + 1)}-${pad(utc.getUTCDate())}`
}

function parse(date: string): Date {
  const [, year, month, day] = ISO_DATE.exec(date) ?? []
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
}

export function todayDate(now: Date): string {
  return toIsoDate(new Date(now.getTime() + JST_OFFSET_MS - DAY_START_MS))
}

// 2026-13-40 や 2026-02-29 のような、暦に無い日付も通さない
export function isIsoDate(value: string): boolean {
  return ISO_DATE.test(value) && toIsoDate(parse(value)) === value
}

export function addDays(date: string, days: number): string {
  return toIsoDate(new Date(parse(date).getTime() + days * DAY_MS))
}

export function daysBetween(from: string, to: string): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / DAY_MS)
}

export function dayOfWeek(date: string): string {
  return DAY_OF_WEEK[parse(date).getUTCDay()]
}

export function dayOfMonth(date: string): number {
  return parse(date).getUTCDate()
}

// その日を含む、日曜から土曜の7日
export function weekOf(date: string): string[] {
  const sunday = addDays(date, -parse(date).getUTCDay())
  return Array.from({ length: 7 }, (_, index) => addDays(sunday, index))
}

export function formatMonthDay(date: string): string {
  const parsed = parse(date)
  return `${parsed.getUTCMonth() + 1}月${parsed.getUTCDate()}日`
}

export function formatMonthDayWithWeekday(date: string): string {
  return `${formatMonthDay(date)}(${dayOfWeek(date)})`
}

export function formatSlashDate(date: string): string {
  const parsed = parse(date)
  return `${parsed.getUTCMonth() + 1}/${parsed.getUTCDate()}`
}

export function formatHeading(date: string): string {
  return `${formatMonthDay(date)} ${dayOfWeek(date)}曜日`
}

// その月の1日を含む週を、第1週とする
export function formatWeekLabel(date: string): string {
  const parsed = parse(date)
  const firstDayOfWeek = new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), 1)).getUTCDay()
  const week = Math.ceil((parsed.getUTCDate() + firstDayOfWeek) / 7)
  return `${parsed.getUTCFullYear()}年${parsed.getUTCMonth() + 1}月 第${week}週`
}

export function formatSavedTime(time: Date): string {
  const jst = new Date(time.getTime() + JST_OFFSET_MS)
  return `${pad(jst.getUTCHours())}:${pad(jst.getUTCMinutes())}`
}
