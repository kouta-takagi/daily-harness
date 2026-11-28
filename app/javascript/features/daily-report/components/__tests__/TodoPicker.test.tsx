import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { fetchTodoGroups, fetchTodos } from '@/features/todo/lib/api'
import type { Todo } from '@/features/todo'
import { addReportTodo } from '../../lib/api'
import { TodoPicker } from '../TodoPicker'
import { emptyReport, renderInReport } from './helpers'

vi.mock('@/features/todo/lib/api', () => ({ fetchTodos: vi.fn(), fetchTodoGroups: vi.fn(), createTodo: vi.fn() }))
vi.mock('../../lib/api', () => ({ addReportTodo: vi.fn() }))

const todo = (id: number, name: string, groupId: number): Todo => ({ id, name, routine: false, todo_group_id: groupId, archived_at: null })
const reading = todo(1, '英語の記事を読む', 1)
const cleaning = todo(2, '部屋を掃除する', 1)

describe('TodoPicker', () => {
  beforeEach(() => {
    vi.mocked(fetchTodos).mockResolvedValue([reading, cleaning])
    vi.mocked(fetchTodoGroups).mockResolvedValue([{ id: 1, name: '日常' }])
    vi.mocked(addReportTodo).mockResolvedValue(emptyReport)
  })
  afterEach(() => vi.clearAllMocks())

  it('前回やらなかったものがあれば、日付を付けた見出しで一覧の上に出す', async () => {
    const report = { ...emptyReport, previous: { date: '2026-11-27', todos: [reading] } }
    renderInReport(<TodoPicker report={report} kind="other" open onOpenChange={() => {}} />)

    const previous = await screen.findByRole('region', { name: '前回やらなかった' })
    expect(previous).toHaveTextContent('前回(11月27日)やらなかった')
    expect(within(previous).getByText('英語の記事を読む')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: '日常' })).queryByText('英語の記事を読む')).not.toBeInTheDocument()
  })

  it('前回が無ければ、前回やらなかったの見出しを出さない', async () => {
    renderInReport(<TodoPicker report={emptyReport} kind="other" open onOpenChange={() => {}} />)

    expect(await screen.findByRole('region', { name: '日常' })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: '前回やらなかった' })).not.toBeInTheDocument()
  })

  it('選ぶと、押した枠の種類で計画に入れる', async () => {
    renderInReport(<TodoPicker report={emptyReport} kind="highlight" open onOpenChange={() => {}} />)

    fireEvent.click(await screen.findByRole('button', { name: '部屋を掃除する' }))

    await waitFor(() => expect(addReportTodo).toHaveBeenCalledWith('2026-11-28', 2, 'highlight'))
  })
})
