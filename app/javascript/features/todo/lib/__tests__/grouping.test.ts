import { groupTodos } from '../grouping'
import type { Todo, TodoGroup } from '../types'

const groups: TodoGroup[] = [
  { id: 1, name: '日常' },
  { id: 2, name: '仕事' },
]

const todo = (id: number, name: string, todoGroupId: number): Todo => ({
  id,
  name,
  routine: false,
  todo_group_id: todoGroupId,
  archived_at: null,
})

const todos = [todo(1, '部屋を掃除する', 1), todo(2, '資料を作る', 2), todo(3, '英語の記事を読む', 1)]

describe('groupTodos', () => {
  it('すべてなら、グループの順に、グループごとの一覧を返す', () => {
    expect(groupTodos(todos, groups, 'all', '').map(({ group, todos }) => [group.name, todos.map((t) => t.id)])).toEqual([
      ['日常', [1, 3]],
      ['仕事', [2]],
    ])
  })

  it('グループを選んだら、そのグループだけを返す', () => {
    expect(groupTodos(todos, groups, 2, '').map(({ group }) => group.name)).toEqual(['仕事'])
  })

  it('探す文字があれば、名前に含むものだけを返し、空のグループは返さない', () => {
    expect(groupTodos(todos, groups, 'all', '英語').map(({ group, todos }) => [group.name, todos.map((t) => t.id)])).toEqual([
      ['日常', [3]],
    ])
  })

  it('探す文字の前後の空白は無視する', () => {
    expect(groupTodos(todos, groups, 'all', ' 英語 ').flatMap(({ todos }) => todos.map((t) => t.id))).toEqual([3])
  })

  it('探さずにすべてを見るとき、空のグループは返さない', () => {
    expect(groupTodos([todo(1, '部屋を掃除する', 1)], groups, 'all', '').map(({ group }) => group.name)).toEqual(['日常'])
  })
})
