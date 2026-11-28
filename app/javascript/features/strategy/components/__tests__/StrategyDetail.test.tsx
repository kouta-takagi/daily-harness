import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { archiveStrategy, fetchStrategies } from '../../lib/api'
import type { StrategyDetail as StrategyDetailData } from '../../lib/types'
import { StrategyDetail } from '../StrategyDetail'

vi.mock('../../lib/api', () => ({ archiveStrategy: vi.fn(), fetchStrategies: vi.fn() }))

const strategy: StrategyDetailData = { id: 1, name: 'カフェで作業する', kind: 'charge', memo: '', archived_at: null }

function renderDetail(target: StrategyDetailData) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/strategies/1']}>
        <Routes>
          <Route path="/strategies/:id" element={<StrategyDetail strategy={target} />} />
          <Route path="/strategies" element={<p>一覧の画面</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('StrategyDetail', () => {
  beforeEach(() => {
    vi.mocked(archiveStrategy).mockResolvedValue({ ...strategy, archived_at: '2026-11-28T21:00:00+09:00' })
    vi.mocked(fetchStrategies).mockResolvedValue([])
  })
  afterEach(() => vi.clearAllMocks())

  it('見出しに種類を出す', () => {
    renderDetail(strategy)

    expect(screen.getByText('チャージ', { selector: 'span' })).toBeInTheDocument()
  })

  it('確かめの窓でしまうを押すと、しまって一覧へ移る', async () => {
    renderDetail(strategy)

    fireEvent.click(screen.getByRole('button', { name: 'しまう' }))
    fireEvent.click(screen.getAllByRole('button', { name: 'しまう' }).at(-1)!)

    expect(await screen.findByText('一覧の画面')).toBeInTheDocument()
    expect(archiveStrategy).toHaveBeenCalledWith(1)
  })

  it('しまったものは「しまってあります」と出し、しまうのボタンを出さない', () => {
    renderDetail({ ...strategy, archived_at: '2026-11-28T21:00:00+09:00' })

    expect(screen.getByText('しまってあります')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'しまう' })).not.toBeInTheDocument()
  })
})
