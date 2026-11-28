import { ApiError, apiClient, extractErrorMessages } from '../client'
import { reloadPage } from '@/shared/lib/navigation'

vi.mock('@/shared/lib/navigation', () => ({ reloadPage: vi.fn() }))

function respond(status: number, body?: unknown) {
  const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(text || null, { status })))
}

describe('apiClient', () => {
  beforeEach(() => {
    document.head.innerHTML = '<meta name="csrf-token" content="token-123">'
    vi.mocked(reloadPage).mockClear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('CSRF トークンを付けて JSON で送り、返事の JSON を返す', async () => {
    respond(200, { redirect_url: '/' })

    await expect(apiClient.post('/api/session', { user: { email: 'a' } })).resolves.toEqual({ redirect_url: '/' })

    const [path, init] = vi.mocked(fetch).mock.calls[0]
    expect(path).toBe('/api/session')
    expect(init?.headers).toMatchObject({ 'X-CSRF-Token': 'token-123', 'Content-Type': 'application/json' })
    expect(init?.body).toBe(JSON.stringify({ user: { email: 'a' } }))
  })

  it('入力の誤りの 422 は、サーバーの文言を持つエラーにする', async () => {
    respond(422, { errors: ['メールアドレスかパスワードが違います'] })

    const error = await apiClient.post('/api/session', {}).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(extractErrorMessages(error)).toEqual(['メールアドレスかパスワードが違います'])
    expect(reloadPage).not.toHaveBeenCalled()
  })

  it('401 なら、ページを開き直す(サーバーの門番がログインの画面へ送る)', async () => {
    respond(401, { error: 'ログインしてください' })

    void apiClient.delete('/api/session')
    await vi.waitFor(() => expect(reloadPage).toHaveBeenCalledOnce())
  })

  it('errors の無い 422(CSRF トークンが古い)なら、ページを開き直す', async () => {
    respond(422, '<html>InvalidAuthenticityToken</html>')

    void apiClient.post('/api/session', {})
    await vi.waitFor(() => expect(reloadPage).toHaveBeenCalledOnce())
  })
})

describe('extractErrorMessages', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('errors の無い 500 には、通信の失敗の文言を返す', async () => {
    respond(500, '<html>Internal Server Error</html>')

    const error = await apiClient.get('/api/anything').catch((e: unknown) => e)

    expect(extractErrorMessages(error)).toEqual(['通信できませんでした。もう一度試してください'])
  })

  it('サーバーの文言が無いエラーには、通信の失敗の文言を返す', () => {
    expect(extractErrorMessages(new TypeError('Failed to fetch'))).toEqual(['通信できませんでした。もう一度試してください'])
  })
})
