import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { archiveTodo } from '../../lib/api'
import type { Todo } from '../../lib/types'
import { ArchiveTodoButton } from '../ArchiveTodoButton'

vi.mock('../../lib/api', () => ({ archiveTodo: vi.fn() }))

const todo: Todo = { id: 1, name: '部屋を掃除する', routine: false, todo_group_id: 1, archived_at: null }

function renderButton(onArchived = vi.fn()) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ArchiveTodoButton todo={todo} onArchived={onArchived} />
    </QueryClientProvider>,
  )
  return onArchived
}

describe('ArchiveTodoButton', () => {
  beforeEach(() => {
    vi.mocked(archiveTodo).mockResolvedValue({ ...todo, archived_at: '2026-11-28T21:00:00+09:00' })
  })
  afterEach(() => vi.clearAllMocks())

  it('しまうを押しただけでは、しまわずに確かめる', () => {
    renderButton()

    fireEvent.click(screen.getByRole('button', { name: 'しまう' }))

    expect(screen.getByRole('dialog')).toHaveTextContent('戻す画面はまだありません')
    expect(archiveTodo).not.toHaveBeenCalled()
  })

  it('確かめの窓でやめると、しまわない', () => {
    renderButton()

    fireEvent.click(screen.getByRole('button', { name: 'しまう' }))
    fireEvent.click(screen.getByRole('button', { name: 'やめる' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(archiveTodo).not.toHaveBeenCalled()
  })

  it('確かめの窓でしまうを押すと、しまって知らせる', async () => {
    const onArchived = renderButton()

    fireEvent.click(screen.getByRole('button', { name: 'しまう' }))
    fireEvent.click(screen.getAllByRole('button', { name: 'しまう' }).at(-1)!)

    await waitFor(() => expect(onArchived).toHaveBeenCalledOnce())
    expect(archiveTodo).toHaveBeenCalledWith(1)
  })
})
