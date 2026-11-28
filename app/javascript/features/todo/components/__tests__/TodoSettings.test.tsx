import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { ApiError } from '@/shared/api/client'
import { updateTodo } from '../../lib/api'
import type { Todo } from '../../lib/types'
import { TodoSettings } from '../TodoSettings'

vi.mock('../../lib/api', () => ({ updateTodo: vi.fn() }))

const groups = [
  { id: 1, name: '日常' },
  { id: 2, name: '仕事' },
]
const todo: Todo = { id: 1, name: '部屋を掃除する', routine: false, todo_group_id: 1, archived_at: null }

function renderSettings(target: Todo) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TodoSettings todo={target} groups={groups} />
    </QueryClientProvider>,
  )
}

describe('TodoSettings', () => {
  beforeEach(() => {
    vi.mocked(updateTodo).mockResolvedValue(todo)
  })
  afterEach(() => vi.clearAllMocks())

  it('名前は、欄から離れた時に、名前だけを保存する', async () => {
    renderSettings(todo)

    const name = screen.getByRole('textbox', { name: '名前' })
    fireEvent.change(name, { target: { value: '床を拭く' } })
    fireEvent.blur(name)

    await waitFor(() => expect(updateTodo).toHaveBeenCalledWith(1, { name: '床を拭く' }))
  })

  it('保存に失敗したら、帯を出し、名前の欄を保存済みの値に戻す', async () => {
    vi.mocked(updateTodo).mockRejectedValue(new ApiError(422, ['名前は100文字以内で入力してください']))
    renderSettings(todo)

    const name = screen.getByRole('textbox', { name: '名前' })
    fireEvent.change(name, { target: { value: '床を拭く' } })
    fireEvent.blur(name)

    expect(await screen.findByRole('alert')).toHaveTextContent('名前は100文字以内で入力してください')
    expect(screen.getByRole('textbox', { name: '名前' })).toHaveValue('部屋を掃除する')
  })

  it('名前を変えずに離れたら、保存しない', () => {
    renderSettings(todo)

    fireEvent.blur(screen.getByRole('textbox', { name: '名前' }))

    expect(updateTodo).not.toHaveBeenCalled()
  })

  it('名前を空にして離れたら、保存せずに文言を出す', () => {
    renderSettings(todo)

    const name = screen.getByRole('textbox', { name: '名前' })
    fireEvent.change(name, { target: { value: '　' } })
    fireEvent.blur(name)

    expect(updateTodo).not.toHaveBeenCalled()
    expect(screen.getByText('名前を入力してください')).toBeInTheDocument()
  })

  it('グループを変えたら、グループだけを保存する', async () => {
    renderSettings(todo)

    fireEvent.change(screen.getByRole('combobox', { name: 'グループ' }), { target: { value: '2' } })

    await waitFor(() => expect(updateTodo).toHaveBeenCalledWith(1, { todo_group_id: 2 }))
  })

  it('保存の返事が来るまでは、ルーチンとグループを選び直せない', async () => {
    vi.mocked(updateTodo).mockReturnValue(new Promise(() => {}))
    renderSettings(todo)

    fireEvent.click(screen.getByRole('switch', { name: 'ルーチン' }))

    await waitFor(() => expect(screen.getByRole('switch', { name: 'ルーチン' })).toBeDisabled())
    expect(screen.getByRole('combobox', { name: 'グループ' })).toBeDisabled()
  })

  it('しまったものは、どの欄も直せない', () => {
    renderSettings({ ...todo, archived_at: '2026-11-28T21:00:00+09:00' })

    expect(screen.getByRole('textbox', { name: '名前' })).toBeDisabled()
    expect(screen.getByRole('combobox', { name: 'グループ' })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'ルーチン' })).toBeDisabled()
  })
})
