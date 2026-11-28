import type { Strategy, StrategyKind } from '@/features/strategy'
import type { Todo, TodoGroup } from '@/features/todo'
import type { DailyReport } from './types'

export type PickableTodos = {
  previous: Todo[]
  groups: { group: TodoGroup; todos: Todo[] }[]
}

const matches = (name: string, query: string) => name.includes(query.trim())

// 選ぶ一覧に出すやりたいこと。この日報で選び済みのものは出さない。
// 前回やらなかったものは上にだけ出し、グループの下には重ねて出さない。
// しまったものと完了したものは、サーバーが返さない
export function pickableTodos(report: DailyReport, todos: Todo[], groups: TodoGroup[], query: string): PickableTodos {
  const chosen = new Set(report.todos.map((item) => item.todo.id))
  const pickable = (todo: Todo) => !chosen.has(todo.id) && matches(todo.name, query)
  const previous = (report.previous?.todos ?? []).filter(pickable)
  const shownAbove = new Set(previous.map((todo) => todo.id))
  return {
    previous,
    groups: groups
      .map((group) => ({
        group,
        todos: todos.filter((todo) => todo.todo_group_id === group.id && !shownAbove.has(todo.id) && pickable(todo)),
      }))
      .filter(({ todos }) => todos.length > 0),
  }
}

// 選ぶ一覧に出す戦略。押した列の種類で、この日報で選び済みでないもの
export function pickableStrategies(report: DailyReport, strategies: Strategy[], kind: StrategyKind, query: string): Strategy[] {
  const chosen = new Set(report.strategies.map((item) => item.strategy.id))
  return strategies.filter((strategy) => strategy.kind === kind && !chosen.has(strategy.id) && matches(strategy.name, query))
}
