import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { ApiError } from '@/shared/api/client'
import { updateDailyReport } from '../../lib/api'
import { memoSchema } from '../../lib/schema'
import { AutosaveText } from '../AutosaveText'
import { NotesSection } from '../NotesSection'
import { emptyReport, renderInReport } from './helpers'

vi.mock('../../lib/api', () => ({ updateDailyReport: vi.fn() }))

const savedReport = { id: 1, date: '2026-11-28', diary: '', gratitude: '', todos: [], strategies: [], previous: null }

// 日記の欄を、日報を書く API の呼び出しと一緒に描く
function renderDiary() {
  renderInReport(<NotesSection report={emptyReport} />)
  return screen.getByRole('textbox', { name: '日記' })
}

describe('AutosaveText(日記の欄で試す)', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('打つのが1秒止まったら、ボタンを押さずに保存し、下の帯に保存した時刻を出す', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.mocked(updateDailyReport).mockResolvedValue({ ...savedReport, diary: '集中できた' })
    const diary = renderDiary()

    fireEvent.change(diary, { target: { value: '集中できた' } })
    expect(updateDailyReport).not.toHaveBeenCalled()
    await act(() => vi.advanceTimersByTimeAsync(1_000))

    expect(updateDailyReport).toHaveBeenCalledWith('2026-11-28', { diary: '集中できた' })
    expect(await screen.findByText(/に保存しました/)).toBeInTheDocument()
  })

  it('欄を離れた時にも保存する。変えていなければ送らない', async () => {
    vi.mocked(updateDailyReport).mockResolvedValue({ ...savedReport, diary: '集中できた' })
    const diary = renderDiary()

    fireEvent.blur(diary)
    expect(updateDailyReport).not.toHaveBeenCalled()

    fireEvent.change(diary, { target: { value: '集中できた' } })
    fireEvent.blur(diary)
    await waitFor(() => expect(updateDailyReport).toHaveBeenCalledTimes(1))
  })

  it('保存に失敗したら帯を出し、書いた文は残す', async () => {
    vi.mocked(updateDailyReport).mockRejectedValue(new TypeError('Failed to fetch'))
    const diary = renderDiary()

    fireEvent.change(diary, { target: { value: '集中できた' } })
    fireEvent.blur(diary)

    expect(await screen.findByRole('alert')).toHaveTextContent('通信できませんでした')
    expect(diary).toHaveValue('集中できた')
  })

  it('古い画面から外した行を直して 404 になったら、取り直したと帯で知らせる', async () => {
    vi.mocked(updateDailyReport).mockRejectedValue(new ApiError(404, []))
    const diary = renderDiary()

    fireEvent.change(diary, { target: { value: '集中できた' } })
    fireEvent.blur(diary)

    expect(await screen.findByRole('alert')).toHaveTextContent('外した行は直せません。日報を取り直しました。')
  })

  it('上限を超えたら送らずに、欄の下に文言を出す', () => {
    const save = vi.fn()
    renderInReport(<AutosaveText label="メモ" value="" maxLength={500} schema={memoSchema} save={save} />)
    const memo = screen.getByRole('textbox', { name: 'メモ' })

    fireEvent.change(memo, { target: { value: 'あ'.repeat(201) } })
    fireEvent.blur(memo)

    return waitFor(() => {
      expect(screen.getByText('メモは200文字以内で入力してください')).toBeInTheDocument()
      expect(save).not.toHaveBeenCalled()
    })
  })

})
