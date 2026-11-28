import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { updateStrategy } from '../../lib/api'
import type { StrategyWithMemo } from '../../lib/types'
import { StrategySettings } from '../StrategySettings'

vi.mock('../../lib/api', () => ({ updateStrategy: vi.fn() }))

const strategy: StrategyWithMemo = { id: 1, name: 'カフェで作業する', kind: 'laser', memo: '', archived_at: null }

function renderSettings(target: StrategyWithMemo) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StrategySettings strategy={target} />
    </QueryClientProvider>,
  )
}

describe('StrategySettings', () => {
  beforeEach(() => {
    vi.mocked(updateStrategy).mockResolvedValue(strategy)
  })
  afterEach(() => vi.clearAllMocks())

  it('種類を押したら、種類だけを保存する', async () => {
    renderSettings(strategy)

    fireEvent.click(screen.getByRole('radio', { name: 'チャージ' }))

    await waitFor(() => expect(updateStrategy).toHaveBeenCalledWith(1, { kind: 'charge' }))
  })

  it('今の種類を押しても、保存しない', () => {
    renderSettings(strategy)

    fireEvent.click(screen.getByRole('radio', { name: 'レーザー' }))

    expect(updateStrategy).not.toHaveBeenCalled()
  })

  it('保存の返事が来るまでは、種類を選び直せない', async () => {
    vi.mocked(updateStrategy).mockReturnValue(new Promise(() => {}))
    renderSettings(strategy)

    fireEvent.click(screen.getByRole('radio', { name: 'チャージ' }))

    await waitFor(() => expect(screen.getByRole('radio', { name: 'レーザー' })).toBeDisabled())
  })

  it('しまったものは、名前も種類も直せない', () => {
    renderSettings({ ...strategy, archived_at: '2026-11-28T21:00:00+09:00' })

    expect(screen.getByRole('textbox', { name: '名前' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: 'チャージ' })).toBeDisabled()
  })
})
