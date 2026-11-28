import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { archiveStrategy, fetchStrategies, fetchStrategyUsage } from '../../lib/api'
import type { StrategyUsage, StrategyWithMemo } from '../../lib/types'
import { StrategyDetail } from '../StrategyDetail'

vi.mock('../../lib/api', () => ({ archiveStrategy: vi.fn(), fetchStrategies: vi.fn(), fetchStrategyUsage: vi.fn() }))

const strategy: StrategyWithMemo = { id: 1, name: 'カフェで作業する', kind: 'charge', memo: '', archived_at: null }
const unused: StrategyUsage = { use_count: 0, average_rating: null, last_used_on: null, records: [] }

function renderDetail(target: StrategyWithMemo) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/strategies/1']}>
        <Routes>
          <Route path="/strategies/:id" element={<StrategyDetail strategy={target} today="2026-11-28" />} />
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
    vi.mocked(fetchStrategyUsage).mockResolvedValue(unused)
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

  it('使った記録があれば、要約の1行と評価のグラフを出し、感想の行からその日の日報へ飛ぶ', async () => {
    vi.mocked(fetchStrategyUsage).mockResolvedValue({
      use_count: 2,
      average_rating: 3.5,
      last_used_on: '2026-11-28',
      records: [
        { id: 11, date: '2026-11-28', rating: 3, impression: '' },
        { id: 10, date: '2026-11-26', rating: 4, impression: 'コメダは電源あり' },
      ],
    })
    renderDetail(strategy)

    expect(await screen.findByText('2 回使い、平均の評価は 3.5。最後は今日')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '11月26日 4、11月28日 3' })).toBeInTheDocument()
    const impressions = screen.getByRole('region', { name: '感想' })
    expect(within(impressions).getByRole('link', { name: '11月28日(土)' })).toHaveAttribute('href', '/daily_reports/2026-11-28')
    expect(within(impressions).getByText('感想なし')).toBeInTheDocument()
    expect(within(impressions).getByText('コメダは電源あり')).toBeInTheDocument()
  })

  it('使ったことが無ければ、要約に「まだ使っていない」と出し、グラフを出さない', async () => {
    renderDetail(strategy)

    expect(await screen.findByText('まだ使っていない')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: '感想' })).getByText('まだありません')).toBeInTheDocument()
    expect(screen.queryByText('使った日ごとの評価')).not.toBeInTheDocument()
  })
})
