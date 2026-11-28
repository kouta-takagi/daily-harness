import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { TodoList } from '../TodoList'

describe('TodoList', () => {
  it('グループが無いときは、登録のボタンを出さず、グループを編集は出す', () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <MemoryRouter>
          <TodoList todos={[]} groups={[]} />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(screen.queryByRole('button', { name: '＋ やりたいことを登録' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'グループを編集' })).toBeInTheDocument()
  })
})
