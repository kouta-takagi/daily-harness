import type { Strategy } from '@/features/strategy'
import type { Todo } from '@/features/todo'
import { pickableStrategies, pickableTodos } from '../picker'
import type { DailyReport } from '../types'

const todo = (id: number, name: string, groupId: number): Todo => ({ id, name, routine: false, todo_group_id: groupId, archived_at: null })
const strategy = (id: number, name: string, kind: Strategy['kind']): Strategy => ({ id, name, kind, archived_at: null })
const groups = [
  { id: 1, name: '日常' },
  { id: 2, name: '仕事' },
]
const cleaning = todo(1, '部屋を掃除する', 1)
const reading = todo(2, '英語の記事を読む', 1)
const slides = todo(3, '発表資料を作る', 2)
const emptyReport: DailyReport = {
  id: null, date: '2026-11-28', diary: '', gratitude: '', todos: [], strategies: [], previous: null,
}

describe('pickableTodos', () => {
  it('グループの順に分け、やりたいことが無いグループは出さない', () => {
    const result = pickableTodos(emptyReport, [slides, cleaning], [...groups, { id: 3, name: '空' }], '')

    expect(result.groups).toEqual([
      { group: groups[0], todos: [cleaning] },
      { group: groups[1], todos: [slides] },
    ])
    expect(result.previous).toEqual([])
  })

  it('この日報で選び済みのものは、前回やらなかったものとグループの両方から外す', () => {
    const report: DailyReport = {
      ...emptyReport,
      todos: [{ id: 10, kind: 'highlight', position: 0, result: null, memo: '', todo: reading }],
      previous: { date: '2026-11-27', todos: [reading, cleaning] },
    }

    const result = pickableTodos(report, [cleaning, reading, slides], groups, '')

    expect(result.previous).toEqual([cleaning])
    expect(result.groups.flatMap((entry) => entry.todos)).toEqual([slides])
  })

  it('前回やらなかったものは上にだけ出し、グループの下には重ねない', () => {
    const report = { ...emptyReport, previous: { date: '2026-11-27', todos: [reading] } }

    const result = pickableTodos(report, [cleaning, reading, slides], groups, '')

    expect(result.previous).toEqual([reading])
    expect(result.groups.flatMap((entry) => entry.todos)).toEqual([cleaning, slides])
  })

  it('探す言葉を、前後の空白を除いて名前に含むものだけを出す', () => {
    const report = { ...emptyReport, previous: { date: '2026-11-27', todos: [reading] } }

    const result = pickableTodos(report, [cleaning, reading, slides], groups, ' 掃除 ')

    expect(result.previous).toEqual([])
    expect(result.groups).toEqual([{ group: groups[0], todos: [cleaning] }])
  })
})

describe('pickableStrategies', () => {
  const cafe = strategy(1, 'カフェで作業する', 'laser')
  const safe = strategy(2, 'スマホを金庫に入れる', 'laser')
  const workout = strategy(3, '筋トレをする', 'charge')

  it('押した列の種類で、選び済みでないものを出す', () => {
    const report: DailyReport = {
      ...emptyReport,
      strategies: [{ id: 10, rating: null, impression: '', strategy: { ...cafe, use_count: 0 } }],
    }

    expect(pickableStrategies(report, [cafe, safe, workout], 'laser', '')).toEqual([safe])
    expect(pickableStrategies(report, [cafe, safe, workout], 'charge', '')).toEqual([workout])
  })

  it('探す言葉を名前に含むものだけを出す', () => {
    expect(pickableStrategies(emptyReport, [cafe, safe], 'laser', 'カフェ')).toEqual([cafe])
  })
})
