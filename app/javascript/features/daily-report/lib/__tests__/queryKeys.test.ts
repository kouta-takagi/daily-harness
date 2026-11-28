import { dailyReportKeys } from '../queryKeys'

describe('dailyReportKeys', () => {
  it('週の帯と日報の詳細は、どちらも all の下にある', () => {
    expect(dailyReportKeys.list('2026-11-22', '2026-11-28').slice(0, 1)).toEqual(dailyReportKeys.all)
    expect(dailyReportKeys.detail('2026-11-28').slice(0, 1)).toEqual(dailyReportKeys.all)
  })

  it('週の帯は lists の下、日報は details の下で、互いに重ならない', () => {
    expect(dailyReportKeys.list('2026-11-22', '2026-11-28').slice(0, 2)).toEqual(dailyReportKeys.lists())
    expect(dailyReportKeys.detail('2026-11-28').slice(0, 2)).toEqual(dailyReportKeys.details())
    expect(dailyReportKeys.lists()).not.toEqual(dailyReportKeys.details())
  })

  it('日付ごとに別のキーになる', () => {
    expect(dailyReportKeys.detail('2026-11-28')).not.toEqual(dailyReportKeys.detail('2026-11-29'))
  })

  it('やりたいことの日報での記録は、all の下で、週の帯と日報の詳細に重ならず、やりたいことごとに分かれる', () => {
    expect(dailyReportKeys.todoRecords(1).slice(0, 1)).toEqual(dailyReportKeys.all)
    expect(dailyReportKeys.todoRecords(1).slice(0, 2)).not.toEqual(dailyReportKeys.lists())
    expect(dailyReportKeys.todoRecords(1).slice(0, 2)).not.toEqual(dailyReportKeys.details())
    expect(dailyReportKeys.todoRecords(1)).not.toEqual(dailyReportKeys.todoRecords(2))
  })
})
