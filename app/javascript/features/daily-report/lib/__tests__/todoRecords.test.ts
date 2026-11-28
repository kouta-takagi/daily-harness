import type { Todo } from '@/features/todo'
import { todayTodoMarks, todoRecordSummary } from '../todoRecords'
import type { DailyReport, ReportTodo, TodoRecord } from '../types'

const record = (overrides: Partial<TodoRecord>): TodoRecord => ({ id: 1, date: '2026-11-28', result: null, memo: '', ...overrides })

describe('todoRecordSummary', () => {
  it('選んだ回数、やった回数、最後に選んだ日とその結果を1行にする', () => {
    const records = [
      record({ id: 5, date: '2026-11-28', result: 'partial' }),
      record({ id: 4, date: '2026-11-22', result: 'done' }),
      record({ id: 3, date: '2026-11-16', result: 'not_done' }),
      record({ id: 2, date: '2026-11-15', result: 'done' }),
      record({ id: 1, date: '2026-11-08', result: 'done' }),
    ]

    expect(todoRecordSummary(records)).toBe('5 回選び、3 回やった。最後は 11月28日(一部)')
  })

  it('最後の結果が「やった」「やらなかった」なら、その言葉を添える', () => {
    expect(todoRecordSummary([record({ result: 'done' })])).toBe('1 回選び、1 回やった。最後は 11月28日(やった)')
    expect(todoRecordSummary([record({ result: 'not_done' })])).toBe('1 回選び、0 回やった。最後は 11月28日(やらなかった)')
  })

  it('最後の結果がまだ空なら、括弧を付けない', () => {
    expect(todoRecordSummary([record({ result: null })])).toBe('1 回選び、0 回やった。最後は 11月28日')
  })

  it('選んだことが無ければ null', () => {
    expect(todoRecordSummary([])).toBeNull()
  })
})

describe('todayTodoMarks', () => {
  const todo = (id: number): Todo => ({ id, name: `やりたいこと${id}`, routine: false, todo_group_id: 1, archived_at: null })
  const item = (id: number, kind: ReportTodo['kind']): ReportTodo => ({ id, kind, position: 0, result: null, memo: '', todo: todo(id) })
  const report = (overrides: Partial<DailyReport>): DailyReport => ({
    id: 1, date: '2026-11-29', diary: '', gratitude: '', todos: [], strategies: [], previous: null, ...overrides,
  })

  it('今日の日報のハイライトと、前回の日報でやらなかったものを返す', () => {
    const marks = todayTodoMarks(
      report({ todos: [item(1, 'other'), item(2, 'highlight')], previous: { date: '2026-11-27', todos: [todo(3), todo(4)] } }),
    )

    expect(marks).toEqual({ highlightTodoId: 2, missedTodoIds: [3, 4] })
  })

  it('ハイライトも前回の日報も無ければ、どちらも空', () => {
    expect(todayTodoMarks(report({ todos: [item(1, 'other')] }))).toEqual({ highlightTodoId: null, missedTodoIds: [] })
  })
})
