export const ROUTES = {
  home: '/',
  login: '/login',
  dailyReport: (date: string) => `/daily_reports/${date}`,
  todos: '/todos',
  todo: (id: number) => `/todos/${id}`,
  strategies: '/strategies',
  strategy: (id: number) => `/strategies/${id}`,
} as const

// react-router に渡す、URL の形
export const ROUTE_PATTERNS = {
  dailyReport: '/daily_reports/:date',
  todo: '/todos/:id',
  strategy: '/strategies/:id',
} as const
