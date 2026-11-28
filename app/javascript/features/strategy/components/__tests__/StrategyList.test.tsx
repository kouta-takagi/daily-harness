import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { StrategyList } from '../StrategyList'

function renderList(strategies: Parameters<typeof StrategyList>[0]['strategies']) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <StrategyList strategies={strategies} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('StrategyList', () => {
  it('戦略を種類の列に分けて出し、戦略が無い列には「まだありません」と出す', () => {
    renderList([{ id: 1, name: 'カフェで作業する', kind: 'laser', archived_at: null }])

    expect(within(screen.getByRole('region', { name: 'レーザー' })).getByRole('link', { name: 'カフェで作業する' })).toHaveAttribute(
      'href',
      '/strategies/1',
    )
    expect(within(screen.getByRole('region', { name: 'チャージ' })).getByText('まだありません')).toBeInTheDocument()
  })
})
