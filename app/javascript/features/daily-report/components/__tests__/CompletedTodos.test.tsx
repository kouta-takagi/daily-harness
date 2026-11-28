import { fireEvent, render, screen, within } from '@testing-library/react'
import type { CompletedTodo } from '../../lib/types'
import { CompletedTodos } from '../CompletedTodos'

const completed: CompletedTodo[] = [
  { id: 1, name: '確定申告の書類をそろえる', routine: false, todo_group_id: 1, archived_at: null, done_on: '2026-11-25' },
  { id: 2, name: '自転車のパンクを直す', routine: false, todo_group_id: 1, archived_at: null, done_on: '2026-11-20' },
]

describe('CompletedTodos', () => {
  it('はじめは件数だけを出し、押すと、やった日と一緒に返ってきた順で出す', () => {
    render(<CompletedTodos todos={completed} />)

    expect(screen.queryByRole('list', { name: '完了したもの' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '完了したものを見る(2件)' }))

    const rows = within(screen.getByRole('list', { name: '完了したもの' })).getAllByRole('listitem')
    expect(rows.map((row) => row.textContent)).toEqual(['確定申告の書類をそろえる11月25日にやった', '自転車のパンクを直す11月20日にやった'])
  })

  it('もう一度押すと隠す', () => {
    render(<CompletedTodos todos={completed} />)

    fireEvent.click(screen.getByRole('button', { name: '完了したものを見る(2件)' }))
    fireEvent.click(screen.getByRole('button', { name: '完了したものを隠す' }))

    expect(screen.queryByRole('list', { name: '完了したもの' })).not.toBeInTheDocument()
  })

  it('完了したものが無ければ、何も出さない', () => {
    const { container } = render(<CompletedTodos todos={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
