import type { Strategy } from '../types'
import { groupByKind, strategyKindLabel } from '../kinds'

const strategy = (id: number, kind: Strategy['kind']): Strategy => ({ id, name: `戦略${id}`, kind, archived_at: null })

describe('groupByKind', () => {
  it('レーザー、チャージの順に分け、それぞれ受け取った順のまま並べる', () => {
    const groups = groupByKind([strategy(1, 'charge'), strategy(2, 'laser'), strategy(3, 'charge')])

    expect(groups.map(({ kind, strategies }) => [kind, strategies.map((s) => s.id)])).toEqual([
      ['laser', [2]],
      ['charge', [1, 3]],
    ])
  })

  it('戦略が無い種類も、空の列として返す', () => {
    expect(groupByKind([]).map(({ kind, strategies }) => [kind, strategies.length])).toEqual([
      ['laser', 0],
      ['charge', 0],
    ])
  })
})

describe('strategyKindLabel', () => {
  it('種類を画面の言葉にする', () => {
    expect(strategyKindLabel('laser')).toBe('レーザー')
    expect(strategyKindLabel('charge')).toBe('チャージ')
  })
})
