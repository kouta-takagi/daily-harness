import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Toaster } from 'sonner'
import { DailyReportPage } from '@/pages/DailyReportPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { StrategiesPage } from '@/pages/StrategiesPage'
import { StrategyPage } from '@/pages/StrategyPage'
import { TodoPage } from '@/pages/TodoPage'
import { TodosPage } from '@/pages/TodosPage'
import { AppLayout } from './AppLayout'
import { ROUTE_PATTERNS, ROUTES } from './routes'

const queryClient = new QueryClient()

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path={ROUTES.home} element={<HomePage />} />
            <Route path={ROUTE_PATTERNS.dailyReport} element={<DailyReportPage />} />
            <Route path={ROUTES.todos} element={<TodosPage />} />
            <Route path={ROUTE_PATTERNS.todo} element={<TodoPage />} />
            <Route path={ROUTES.strategies} element={<StrategiesPage />} />
            <Route path={ROUTE_PATTERNS.strategy} element={<StrategyPage />} />
          </Route>
          <Route path={ROUTES.login} element={<LoginPage />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" toastOptions={{ className: 'font-sans' }} />
    </QueryClientProvider>
  )
}
