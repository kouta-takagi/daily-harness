import type { Todo } from '@/features/todo'
import { hasStrategyRecord, hasTodoRecord, splitTodos } from '../report'
import type { DailyReport, ReportTodo } from '../types'

const todo: Todo = { id: 1, name: '部屋を掃除する', routine: false, todo_group_id: 1, archived_at: null }
const item = (overrides: Partial<ReportTodo>): ReportTodo => ({ id: 1, kind: 'other', position: 1, result: null, memo: '', todo, ...overrides })

describe('splitTodos', () => {
  it('ハイライトとその他に分け、その他は返ってきた順のまま', () => {
    const highlight = item({ id: 1, kind: 'highlight', position: 0 })
    const second = item({ id: 3, position: 2 })
    const first = item({ id: 2, position: 1 })
    const report = { todos: [highlight, first, second] } as DailyReport

    expect(splitTodos(report)).toEqual({ highlight, others: [first, second] })
  })

  it('ハイライトが無ければ null', () => {
    expect(splitTodos({ todos: [item({})] } as DailyReport).highlight).toBeNull()
  })
})

describe('書いた物があるか', () => {
  it('項目は、結果かメモのどちらかがあれば true', () => {
    expect(hasTodoRecord(item({}))).toBe(false)
    expect(hasTodoRecord(item({ result: 'not_done' }))).toBe(true)
    expect(hasTodoRecord(item({ memo: '床だけ' }))).toBe(true)
  })

  it('戦略は、評価か感想のどちらかがあれば true', () => {
    const strategy = { id: 1, name: 'カフェで作業する', kind: 'laser' as const, archived_at: null, use_count: 0 }
    expect(hasStrategyRecord({ id: 1, rating: null, impression: '', strategy })).toBe(false)
    expect(hasStrategyRecord({ id: 1, rating: 3, impression: '', strategy })).toBe(true)
    expect(hasStrategyRecord({ id: 1, rating: null, impression: 'よかった', strategy })).toBe(true)
  })
})
