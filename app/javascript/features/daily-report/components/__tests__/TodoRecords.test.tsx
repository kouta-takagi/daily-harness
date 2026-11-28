import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import type { TodoRecord } from '../../lib/types'
import { TodoRecords } from '../TodoRecords'

function renderRecords(records: TodoRecord[]) {
  render(
    <MemoryRouter>
      <TodoRecords records={records} />
    </MemoryRouter>,
  )
}

describe('TodoRecords', () => {
  it('記録の行ごとに、日付、結果、メモを出し、その日の日報へのリンクにする', () => {
    renderRecords([
      { id: 2, date: '2026-11-28', result: 'partial', memo: '床だけやった' },
      { id: 1, date: '2026-11-16', result: null, memo: '' },
    ])

    const links = screen.getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/daily_reports/2026-11-28', '/daily_reports/2026-11-16'])
    expect(links[0]).toHaveTextContent('11月28日(土)一部やった床だけやった')
    expect(links[1]).toHaveTextContent('11月16日(月)結果なしメモなし')
  })

  it('選んだことが無ければ、そう出す', () => {
    renderRecords([])

    expect(screen.getByRole('heading', { name: '日報での記録' })).toBeInTheDocument()
    expect(screen.getByText('まだ日報で選んでいません')).toBeInTheDocument()
  })
})
