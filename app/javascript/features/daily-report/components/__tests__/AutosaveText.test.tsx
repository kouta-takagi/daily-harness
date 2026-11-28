import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { ApiError } from '@/shared/api/client'
import { updateDailyReport } from '../../lib/api'
import { MEMO_MAX, diarySchema, memoSchema } from '../../lib/schema'
import { AutosaveText } from '../AutosaveText'
import { NotesSection } from '../NotesSection'
import { emptyReport, renderInReport, withReport } from './helpers'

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
    // 欄の maxLength を上限より大きくして、zod の確かめに届かせる
    renderInReport(<AutosaveText label="メモ" value="" maxLength={MEMO_MAX * 2} schema={memoSchema} save={save} />)
    const memo = screen.getByRole('textbox', { name: 'メモ' })

    fireEvent.change(memo, { target: { value: 'あ'.repeat(201) } })
    fireEvent.blur(memo)

    return waitFor(() => {
      expect(screen.getByText('メモは200文字以内で入力してください')).toBeInTheDocument()
      expect(save).not.toHaveBeenCalled()
    })
  })


  it('同じ欄は、前の保存が終わってから次を送る', async () => {
    let finishFirst: () => void = () => {}
    const save = vi
      .fn()
      .mockImplementationOnce(() => new Promise<void>((resolve) => (finishFirst = resolve)))
      .mockResolvedValue(undefined)
    renderInReport(<AutosaveText label="日記" value="" maxLength={10_000} schema={diarySchema} save={save} multiline />)
    const diary = screen.getByRole('textbox', { name: '日記' })

    fireEvent.change(diary, { target: { value: '午前は' } })
    fireEvent.blur(diary)
    await waitFor(() => expect(save).toHaveBeenCalledTimes(1))
    // 最初の保存が終わる前に、続きを打って離れる
    fireEvent.change(diary, { target: { value: '午前は集中できた' } })
    fireEvent.blur(diary)
    await act(async () => {})
    expect(save).toHaveBeenCalledTimes(1)

    await act(async () => finishFirst())

    await waitFor(() => expect(save).toHaveBeenCalledTimes(2))
    expect(save).toHaveBeenNthCalledWith(1, '午前は')
    expect(save).toHaveBeenNthCalledWith(2, '午前は集中できた')
  })

  it('欄が消える時(別の画面へ移る時)に、保存できていない文を送る', () => {
    const save = vi.fn().mockResolvedValue(undefined)
    const { unmount } = renderInReport(
      <AutosaveText label="日記" value="" maxLength={10_000} schema={diarySchema} save={save} multiline />,
    )

    fireEvent.change(screen.getByRole('textbox', { name: '日記' }), { target: { value: '集中できた' } })
    unmount()

    return waitFor(() => expect(save).toHaveBeenCalledWith('集中できた'))
  })

  it('保存済みの値が変わったら、書きかけでなければ欄を合わせ、書きかけなら残す', () => {
    const save = vi.fn()
    const view = (value: string) => (
      <AutosaveText label="日記" value={value} maxLength={10_000} schema={diarySchema} save={save} multiline />
    )
    const { rerender } = renderInReport(view('前の文'))
    const diary = screen.getByRole('textbox', { name: '日記' })

    rerender(withReport(view('別の端末の文')))
    expect(diary).toHaveValue('別の端末の文')

    fireEvent.change(diary, { target: { value: '書きかけ' } })
    rerender(withReport(view('さらに別の文')))
    expect(diary).toHaveValue('書きかけ')
  })
})
