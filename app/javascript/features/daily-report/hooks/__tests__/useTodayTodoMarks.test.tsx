import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { fetchDailyReport } from '../../lib/api'
import type { DailyReport } from '../../lib/types'
import { useTodayTodoMarks } from '../useTodoRecords'

vi.mock('../../lib/api', () => ({ fetchDailyReport: vi.fn() }))

// 日本時間 = UTC + 9時間
const at = (utc: string) => new Date(`${utc}Z`)

const report = (date: string): DailyReport => ({
  id: null, date, diary: '', gratitude: '', todos: [], strategies: [], previous: { date: '2026-11-27', todos: [] },
})

function renderMarks() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  return renderHook(() => useTodayTodoMarks(), { wrapper })
}

describe('useTodayTodoMarks', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.mocked(fetchDailyReport).mockImplementation(async (date) => report(date))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('朝4時より前(3:59)は、前の日を今日として日報を読む', async () => {
    vi.setSystemTime(at('2026-11-28T18:59:00'))
    const { result } = renderMarks()

    await waitFor(() => expect(result.current.data).toEqual({ highlightTodoId: null, missedTodoIds: [] }))
    expect(fetchDailyReport).toHaveBeenCalledWith('2026-11-28')
  })

  it('朝4時(4:00)からは、その日を今日として日報を読む', async () => {
    vi.setSystemTime(at('2026-11-28T19:00:00'))
    const { result } = renderMarks()

    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(fetchDailyReport).toHaveBeenCalledWith('2026-11-29')
  })
})
