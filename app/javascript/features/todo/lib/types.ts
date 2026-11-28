export type TodoGroup = {
  id: number
  name: string
}

export type Todo = {
  id: number
  name: string
  routine: boolean
  todo_group_id: number
  archived_at: string | null
}

// 最後に「やった」になった日を添えた、完了したやりたいこと
export type CompletedTodo = Todo & {
  done_on: string
}

export type PasteResponse = {
  count: number
}
