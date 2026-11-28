import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { SaveStatusProvider } from '../../components/SaveStatusProvider'
import { updateReportTodo } from '../../lib/api'
import { dailyReportKeys } from '../../lib/queryKeys'
import type { DailyReport } from '../../lib/types'
import { useUpdateReportTodo } from '../useDailyReportMutations'

vi.mock('../../lib/api', () => ({ updateReportTodo: vi.fn() }))

const date = '2026-11-28'
const report = (diary: string): DailyReport => ({ id: 1, date, diary, gratitude: '', todos: [], strategies: [], previous: null })

function setup() {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  queryClient.setQueryData(dailyReportKeys.detail(date), report('はじめ'))
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <SaveStatusProvider date={date}>{children}</SaveStatusProvider>
    </QueryClientProvider>
  )
  const { result } = renderHook(() => ({ first: useUpdateReportTodo(date, 1), second: useUpdateReportTodo(date, 2) }), { wrapper })
  return { queryClient, result }
}

// 送った後に、好きな順で返事を返せる Promise
function deferred() {
  let resolve: (value: DailyReport) => void = () => {}
  const promise = new Promise<DailyReport>((done) => (resolve = done))
  return { promise, resolve }
}

describe('日報を書く mutation', () => {
  afterEach(() => vi.clearAllMocks())

  it('重なっていなければ、返事の日報でキャッシュを置き換える', async () => {
    vi.mocked(updateReportTodo).mockResolvedValue(report('メモの後'))
    const { queryClient, result } = setup()

    act(() => result.current.first.mutate({ memo: '床だけ' }))

    await waitFor(() => expect(queryClient.getQueryData(dailyReportKeys.detail(date))).toEqual(report('メモの後')))
    expect(queryClient.getQueryState(dailyReportKeys.detail(date))?.isInvalidated).toBe(false)
  })

  it('書き込みが重なったら、途中の返事で置き換えず、最後が終わった時に取り直す', async () => {
    const first = deferred()
    const second = deferred()
    vi.mocked(updateReportTodo).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    const { queryClient, result } = setup()

    act(() => {
      result.current.first.mutate({ memo: '床だけ' })
      result.current.second.mutate({ result: 'done' })
    })
    await waitFor(() => expect(updateReportTodo).toHaveBeenCalledTimes(2))

    // 後に送った方が先に返り、先に送った方の古い返事が後から届く
    await act(async () => second.resolve(report('新しい')))
    expect(queryClient.getQueryData(dailyReportKeys.detail(date))).toEqual(report('はじめ'))
    await act(async () => first.resolve(report('古い')))

    expect(queryClient.getQueryData(dailyReportKeys.detail(date))).toEqual(report('はじめ'))
    expect(queryClient.getQueryState(dailyReportKeys.detail(date))?.isInvalidated).toBe(true)
  })
})
