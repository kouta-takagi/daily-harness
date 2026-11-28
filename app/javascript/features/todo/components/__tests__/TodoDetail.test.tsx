import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { archiveTodo, fetchTodos } from '../../lib/api'
import type { Todo } from '../../lib/types'
import { TodoDetail } from '../TodoDetail'

vi.mock('../../lib/api', () => ({ archiveTodo: vi.fn(), fetchTodos: vi.fn() }))

const groups = [{ id: 1, name: '日常' }]
const todo: Todo = { id: 1, name: '部屋を掃除する', routine: false, todo_group_id: 1, archived_at: null }

function renderDetail() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/todos/1']}>
        <Routes>
          <Route path="/todos/:id" element={<TodoDetail todo={todo} groups={groups} />} />
          <Route path="/todos" element={<p>一覧の画面</p>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('TodoDetail のしまう', () => {
  beforeEach(() => {
    vi.mocked(archiveTodo).mockResolvedValue({ ...todo, archived_at: '2026-11-28T21:00:00+09:00' })
    vi.mocked(fetchTodos).mockResolvedValue([])
  })
  afterEach(() => vi.clearAllMocks())

  it('しまうを押しただけでは、しまわずに確かめる', () => {
    renderDetail()

    fireEvent.click(screen.getByRole('button', { name: 'しまう' }))

    expect(screen.getByRole('dialog')).toHaveTextContent('戻す画面はまだありません')
    expect(archiveTodo).not.toHaveBeenCalled()
  })

  it('確かめの窓でやめると、しまわない', () => {
    renderDetail()

    fireEvent.click(screen.getByRole('button', { name: 'しまう' }))
    fireEvent.click(screen.getByRole('button', { name: 'やめる' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(archiveTodo).not.toHaveBeenCalled()
  })

  it('確かめの窓でしまうを押すと、しまって一覧へ移る', async () => {
    renderDetail()

    fireEvent.click(screen.getByRole('button', { name: 'しまう' }))
    fireEvent.click(screen.getAllByRole('button', { name: 'しまう' }).at(-1)!)

    expect(await screen.findByText('一覧の画面')).toBeInTheDocument()
    expect(archiveTodo).toHaveBeenCalledWith(1)
  })
})
