import {
  addDays,
  dayOfMonth,
  daysBetween,
  formatHeading,
  formatMonthDay,
  formatMonthDayWithWeekday,
  formatSavedTime,
  formatSlashDate,
  formatWeekLabel,
  isIsoDate,
  todayDate,
  weekOf,
} from '../dates'

// 端末の時刻帯によらず同じ答えになるよう、時刻は UTC で書く(日本時間は +9時間)
const at = (utc: string) => new Date(`${utc}Z`)

describe('todayDate', () => {
  it('日本時間の朝4時ちょうどから、その日になる', () => {
    expect(todayDate(at('2026-11-27T19:00:00'))).toBe('2026-11-28')
  })

  it('日本時間の朝3時59分は、前の日のまま', () => {
    expect(todayDate(at('2026-11-27T18:59:59'))).toBe('2026-11-27')
  })

  it('日本時間の深夜0時の前後は、どちらも前の日', () => {
    expect(todayDate(at('2026-11-27T14:59:59'))).toBe('2026-11-27')
    expect(todayDate(at('2026-11-27T15:00:00'))).toBe('2026-11-27')
  })

  it('月末の深夜は前の月の日、朝4時から次の月の1日', () => {
    expect(todayDate(at('2026-11-30T18:59:59'))).toBe('2026-11-30')
    expect(todayDate(at('2026-11-30T19:00:00'))).toBe('2026-12-01')
  })

  it('年末の深夜は前の年の日、朝4時から次の年の1月1日', () => {
    expect(todayDate(at('2026-12-31T18:59:59'))).toBe('2026-12-31')
    expect(todayDate(at('2026-12-31T19:00:00'))).toBe('2027-01-01')
  })
})

describe('isIsoDate', () => {
  it('YYYY-MM-DD の、ある日付なら true', () => {
    expect(isIsoDate('2026-11-28')).toBe(true)
    expect(isIsoDate('2028-02-29')).toBe(true)
  })

  it('形がおかしいか、無い日付なら false', () => {
    for (const value of ['2026-13-40', '2026-02-29', '2026-11-1', '2026-11', 'today', '']) {
      expect(isIsoDate(value)).toBe(false)
    }
  })
})

describe('addDays', () => {
  it('月末と年末をまたいで足し引きする', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
    expect(addDays('2026-11-28', 7)).toBe('2026-12-05')
  })
})

describe('dayOfMonth', () => {
  it('その月の何日かを返す', () => {
    expect(dayOfMonth('2026-11-01')).toBe(1)
    expect(dayOfMonth('2026-12-31')).toBe(31)
  })
})

describe('weekOf', () => {
  it('その日を含む、日曜から土曜の7日を返す', () => {
    expect(weekOf('2026-11-28')).toEqual([
      '2026-11-22', '2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28',
    ])
  })

  it('日曜はその週の最初の日になる', () => {
    expect(weekOf('2026-11-29')[0]).toBe('2026-11-29')
  })

  it('月と年をまたぐ週も7日を返す', () => {
    expect(weekOf('2026-12-31')).toEqual([
      '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02',
    ])
  })
})

describe('日付の書き方', () => {
  it('見出しは「11月28日 土曜日」', () => {
    expect(formatHeading('2026-11-28')).toBe('11月28日 土曜日')
  })

  it('月と日だけは「11月27日」', () => {
    expect(formatMonthDay('2026-11-27')).toBe('11月27日')
  })

  it('週は「2026年11月 第4週」(その月の1日を含む週を第1週とする)', () => {
    expect(formatWeekLabel('2026-11-28')).toBe('2026年11月 第4週')
    expect(formatWeekLabel('2026-11-01')).toBe('2026年11月 第1週')
    expect(formatWeekLabel('2026-12-05')).toBe('2026年12月 第1週')
    expect(formatWeekLabel('2026-12-06')).toBe('2026年12月 第2週')
  })

  it('保存した時刻は、日本時間の「21:42」', () => {
    expect(formatSavedTime(at('2026-11-28T12:42:00'))).toBe('21:42')
    expect(formatSavedTime(at('2026-11-28T15:05:00'))).toBe('00:05')
  })
})

describe('daysBetween', () => {
  it('後の日から前の日を引いた日数を返す', () => {
    expect(daysBetween('2026-11-25', '2026-11-28')).toBe(3)
    expect(daysBetween('2026-11-28', '2026-11-28')).toBe(0)
  })

  it('月末と年末をまたいでも数える', () => {
    expect(daysBetween('2026-11-30', '2026-12-01')).toBe(1)
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
  })

  it('前の日が後なら、負の数を返す', () => {
    expect(daysBetween('2026-11-29', '2026-11-28')).toBe(-1)
  })
})

describe('formatMonthDayWithWeekday', () => {
  it('月と日と曜日を出す', () => {
    expect(formatMonthDayWithWeekday('2026-11-28')).toBe('11月28日(土)')
  })
})

describe('formatSlashDate', () => {
  it('月と日を / で区切る', () => {
    expect(formatSlashDate('2026-01-05')).toBe('1/5')
  })
})
