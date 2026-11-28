import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ApiError } from '@/shared/api/client'
import { updateStrategy } from '../../lib/api'
import type { StrategyWithMemo } from '../../lib/types'
import { StrategyMemo } from '../StrategyMemo'

vi.mock('../../lib/api', () => ({ updateStrategy: vi.fn() }))

const strategy: StrategyWithMemo = { id: 1, name: 'カフェで作業する', kind: 'laser', memo: 'コメダ: 電源あり', archived_at: null }

function renderMemo(target: StrategyWithMemo) {
  const view = render(
    <QueryClientProvider client={new QueryClient()}>
      <StrategyMemo strategy={target} />
    </QueryClientProvider>,
  )
  return {
    memo: () => screen.getByRole('textbox', { name: '戦略メモ' }),
    rerender: (next: StrategyWithMemo) =>
      view.rerender(
        <QueryClientProvider client={new QueryClient()}>
          <StrategyMemo strategy={next} />
        </QueryClientProvider>,
      ),
  }
}

describe('StrategyMemo', () => {
  beforeEach(() => {
    vi.mocked(updateStrategy).mockResolvedValue(strategy)
  })
  afterEach(() => vi.clearAllMocks())

  it('欄から離れた時に、戦略メモだけを、書いたまま保存する', async () => {
    const { memo } = renderMemo(strategy)

    fireEvent.change(memo(), { target: { value: ' コメダ\n\nスタバ ' } })
    fireEvent.blur(memo())

    await waitFor(() => expect(updateStrategy).toHaveBeenCalledWith(1, { memo: ' コメダ\n\nスタバ ' }))
  })

  it('変えずに離れたら、保存しない', () => {
    const { memo } = renderMemo(strategy)

    fireEvent.blur(memo())

    expect(updateStrategy).not.toHaveBeenCalled()
  })

  it('保存に失敗しても、帯を出し、書いた文を残す', async () => {
    vi.mocked(updateStrategy).mockRejectedValue(new ApiError(0, ['通信できませんでした']))
    const { memo } = renderMemo(strategy)

    fireEvent.change(memo(), { target: { value: '長く書いた文' } })
    fireEvent.blur(memo())

    expect(await screen.findByRole('alert')).toHaveTextContent('通信できませんでした')
    expect(memo()).toHaveValue('長く書いた文')
  })

  it('保存に失敗した後に、もう一度離れると、送り直す', async () => {
    vi.mocked(updateStrategy).mockRejectedValueOnce(new ApiError(0, ['通信できませんでした']))
    const { memo } = renderMemo(strategy)

    fireEvent.change(memo(), { target: { value: '長く書いた文' } })
    fireEvent.blur(memo())
    await screen.findByRole('alert')
    fireEvent.blur(memo())

    await waitFor(() => expect(updateStrategy).toHaveBeenCalledTimes(2))
    expect(updateStrategy).toHaveBeenLastCalledWith(1, { memo: '長く書いた文' })
  })

  it('保存済みの値が変わったら、書きかけでなければ欄を合わせる', () => {
    const { memo, rerender } = renderMemo(strategy)

    rerender({ ...strategy, memo: '別の端末で書いた' })

    expect(memo()).toHaveValue('別の端末で書いた')
  })

  it('保存済みの値が変わっても、書きかけの文は消さない', () => {
    const { memo, rerender } = renderMemo(strategy)

    fireEvent.change(memo(), { target: { value: '書きかけ' } })
    rerender({ ...strategy, memo: '別の端末で書いた' })

    expect(memo()).toHaveValue('書きかけ')
  })

  it('しまったものは直せない', () => {
    const { memo } = renderMemo({ ...strategy, archived_at: '2026-11-28T21:00:00+09:00' })

    expect(memo()).toBeDisabled()
  })
})
