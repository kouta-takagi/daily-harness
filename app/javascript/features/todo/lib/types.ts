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

export type PasteResponse = {
  count: number
}
