import { fireEvent, screen } from '@testing-library/react'
import { fetchDailyReportDates } from '../../lib/api'
import { WeekStrip } from '../WeekStrip'
import { renderInReport } from './helpers'

vi.mock('../../lib/api', () => ({ fetchDailyReportDates: vi.fn() }))

describe('WeekStrip', () => {
  beforeEach(() => {
    vi.mocked(fetchDailyReportDates).mockResolvedValue([{ date: '2026-11-27' }])
  })
  afterEach(() => vi.clearAllMocks())

  it('開いた日を含む週を出し、日報がある日を「日報あり」と読ませる', async () => {
    renderInReport(<WeekStrip date="2026-11-28" onPick={() => {}} />)

    expect(await screen.findByRole('button', { name: '11月27日、日報あり' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '11月22日、日報なし' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '11月28日、日報なし' })).toHaveAttribute('aria-current', 'date')
    expect(fetchDailyReportDates).toHaveBeenCalledWith('2026-11-22', '2026-11-28')
  })

  it('‹ › は帯だけを1週ずつ動かし、日を押すとその日を開く', async () => {
    const onPick = vi.fn()
    renderInReport(<WeekStrip date="2026-11-28" onPick={onPick} />)

    fireEvent.click(screen.getByRole('button', { name: '次の週' }))
    expect(await screen.findByRole('button', { name: '11月29日、日報なし' })).toBeInTheDocument()
    expect(onPick).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: '12月5日、日報なし' }))
    expect(onPick).toHaveBeenCalledWith('2026-12-05')
  })
})
