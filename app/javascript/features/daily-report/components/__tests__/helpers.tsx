import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import type { DailyReport } from '../../lib/types'
import { SaveBar } from '../SaveBar'
import { SaveStatusProvider } from '../SaveStatusProvider'

export const emptyReport: DailyReport = {
  id: null, date: '2026-11-28', diary: '', gratitude: '', todos: [], strategies: [], previous: null,
}

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })

// 日報の画面の部品を、保存の状態と下の帯で包む。描き直す時も、同じ包みで渡す
export function withReport(ui: ReactNode, { onNextDay = () => {} } = {}) {
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <SaveStatusProvider date="2026-11-28">
          {ui}
          <SaveBar isCarrying={false} onNextDay={onNextDay} />
        </SaveStatusProvider>
      </MemoryRouter>
    </QueryClientProvider>
  )
}

export function renderInReport(ui: ReactNode, options: { onNextDay?: () => void } = {}) {
  queryClient.clear()
  return render(withReport(ui, options))
}
