import { fireEvent, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { TodoList } from '../TodoList'

const groups = [{ id: 1, name: '日常' }]
const todos = [{ id: 1, name: '部屋を掃除する', routine: false, todo_group_id: 1, archived_at: null }]

function renderList(props: Parameters<typeof TodoList>[0]) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <TodoList {...props} />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('TodoList', () => {
  it('やりたいことが無ければ「まだありません」と出す', () => {
    renderList({ todos: [], groups })

    expect(screen.getByText('まだありません')).toBeInTheDocument()
  })

  it('探して見つからなければ「見つかりません」と出す', () => {
    renderList({ todos, groups })

    fireEvent.change(screen.getByRole('searchbox', { name: 'やりたいことを探す' }), { target: { value: '英語' } })

    expect(screen.getByText('見つかりません')).toBeInTheDocument()
  })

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
