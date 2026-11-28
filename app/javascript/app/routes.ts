export const ROUTES = {
  home: '/',
  login: '/login',
  todos: '/todos',
  todo: (id: number) => `/todos/${id}`,
} as const

// react-router に渡す、URL の形
export const ROUTE_PATTERNS = {
  todo: '/todos/:id',
} as const
