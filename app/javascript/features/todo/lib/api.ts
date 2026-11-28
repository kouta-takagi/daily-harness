import { apiClient } from '@/shared/api/client'
import type { CompletedTodo, PasteResponse, Todo, TodoGroup } from './types'

export type TodoChanges = Partial<Pick<Todo, 'name' | 'todo_group_id' | 'routine'>>

export const fetchTodos = () => apiClient.get<Todo[]>('/api/todos')
export const fetchCompletedTodos = () => apiClient.get<CompletedTodo[]>('/api/completed_todos')
export const fetchTodo = (id: number) => apiClient.get<Todo>(`/api/todos/${id}`)
export const createTodo = (todo: Required<TodoChanges>) => apiClient.post<Todo>('/api/todos', { todo })
// 2台で別の項目を直しても消し合わないよう、変えた項目だけを送る
export const updateTodo = (id: number, changes: TodoChanges) => apiClient.patch<Todo>(`/api/todos/${id}`, { todo: changes })
export const archiveTodo = (id: number) => apiClient.post<Todo>(`/api/todos/${id}/archive`)

export const fetchTodoGroups = () => apiClient.get<TodoGroup[]>('/api/todo_groups')
export const createTodoGroup = (name: string) => apiClient.post<TodoGroup>('/api/todo_groups', { todo_group: { name } })
export const updateTodoGroup = (id: number, name: string) =>
  apiClient.patch<TodoGroup>(`/api/todo_groups/${id}`, { todo_group: { name } })
export const pasteTodos = (todoGroupId: number, text: string) =>
  apiClient.post<PasteResponse>(`/api/todo_groups/${todoGroupId}/paste`, { text })
