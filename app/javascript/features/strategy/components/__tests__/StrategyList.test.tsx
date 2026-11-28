import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { StrategyListItem } from '../../lib/types'
import { StrategyList } from '../StrategyList'

const today = '2026-11-28'

const strategy = (id: number, name: string, usage: Partial<StrategyListItem> = {}): StrategyListItem => ({
  id,
  name,
  kind: 'laser',
  archived_at: null,
  use_count: 0,
  average_rating: null,
  last_used_on: null,
  ...usage,
})

function renderList(strategies: StrategyListItem[]) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <StrategyList strategies={strategies} today={today} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const laserNames = () =>
  within(screen.getByRole('region', { name: 'レーザー' }))
    .getAllByRole('link')
    .map((link) => link.textContent)

describe('StrategyList', () => {
  it('戦略を種類の列に分けて出し、戦略が無い列には「まだありません」と出す', () => {
    renderList([strategy(1, 'カフェで作業する')])

    expect(within(screen.getByRole('region', { name: 'レーザー' })).getByRole('link', { name: /カフェで作業する/ })).toHaveAttribute(
      'href',
      '/strategies/1',
    )
    expect(within(screen.getByRole('region', { name: 'チャージ' })).getByText('まだありません')).toBeInTheDocument()
  })

  it('使った回数、平均の評価、最後に使った日を出す。使ったことの無いものは「まだ使っていない」', () => {
    renderList([strategy(1, 'カフェで作業する', { use_count: 6, average_rating: 3.8, last_used_on: '2026-11-26' }), strategy(2, '通知を切る')])

    const used = screen.getByRole('link', { name: /カフェで作業する/ })
    expect(used).toHaveTextContent('6回使った')
    expect(used).toHaveTextContent('平均 3.8')
    expect(used).toHaveTextContent('2日前に使った')
    expect(screen.getByRole('link', { name: /通知を切る/ })).toHaveTextContent('まだ使っていない')
  })

  describe('並べ替え', () => {
    beforeEach(() => {
      renderList([
        strategy(1, '使っていない'),
        strategy(2, '最近で低い', { use_count: 2, average_rating: 2.5, last_used_on: '2026-11-28' }),
        strategy(3, '前で高い', { use_count: 1, average_rating: 4.8, last_used_on: '2026-11-20' }),
        strategy(4, 'よく使う', { use_count: 12, average_rating: 3.4, last_used_on: '2026-11-25' }),
      ])
    })

    const button = (name: string) => within(screen.getByRole('group', { name: '並べ方' })).getByRole('button', { name })
    const names = () => laserNames().map((text) => text?.match(/^(使っていない|最近で低い|前で高い|よく使う)/)?.[1])

    it('はじめは最近使った順で、使ったことの無いものは下に出す', () => {
      expect(button('最近使った順')).toHaveAttribute('aria-pressed', 'true')
      expect(names()).toEqual(['最近で低い', 'よく使う', '前で高い', '使っていない'])
    })

    it('評価の高い順を押すと、平均の評価の高い順に並び、使ったことの無いものは下に出す', () => {
      fireEvent.click(button('評価の高い順'))

      expect(button('評価の高い順')).toHaveAttribute('aria-pressed', 'true')
      expect(button('最近使った順')).toHaveAttribute('aria-pressed', 'false')
      expect(names()).toEqual(['前で高い', 'よく使う', '最近で低い', '使っていない'])
    })

    it('よく使う順を押すと、使った回数の多い順に並び、使ったことの無いものは下に出す', () => {
      fireEvent.click(button('よく使う順'))

      expect(names()).toEqual(['よく使う', '最近で低い', '前で高い', '使っていない'])
    })
  })
})
