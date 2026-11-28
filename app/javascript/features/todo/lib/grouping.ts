import type { Todo, TodoGroup } from './types'

export type GroupFilter = 'all' | number

export type GroupedTodos = { group: TodoGroup; todos: Todo[] }

// 一覧に出す分を、グループの順に分けて返す。出すものが無いグループは返さない
export function groupTodos(todos: Todo[], groups: TodoGroup[], filter: GroupFilter, query: string): GroupedTodos[] {
  const keyword = query.trim()
  return groups
    .filter((group) => filter === 'all' || group.id === filter)
    .map((group) => ({
      group,
      todos: todos.filter((todo) => todo.todo_group_id === group.id && todo.name.includes(keyword)),
    }))
    .filter(({ todos }) => todos.length > 0)
}
