import { reloadPage } from '@/shared/lib/navigation'

// /api/* を呼ぶ入口。CSRF トークン、ログインが切れたときの移動、エラーの取り出しをここに集める

export class ApiError extends Error {
  readonly status: number
  readonly messages: string[]

  constructor(status: number, messages: string[]) {
    super(messages.join('\n') || `HTTP ${status}`)
    this.status = status
    this.messages = messages
  }
}

const NETWORK_ERROR_MESSAGE = '通信できませんでした。もう一度試してください'

function csrfToken(): string {
  return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? ''
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function errorsOf(body: unknown): string[] | null {
  if (typeof body !== 'object' || body === null || !('errors' in body)) return null
  const { errors } = body as { errors: unknown }
  return Array.isArray(errors) && errors.every((e) => typeof e === 'string') ? errors : null
}

// ページを開き直すあいだに、エラーの帯を一瞬出さないよう、終わらない Promise を返す
function reloadAndWait(): Promise<never> {
  reloadPage()
  return new Promise<never>(() => {})
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken(),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  // ログインが切れた。開き直すと、サーバーの門番が今の画面を覚えてログインの画面へ送る
  if (response.status === 401) return reloadAndWait()

  const data = await readJson(response)
  if (response.ok) return data as T

  const errors = errorsOf(data)
  // errors の無い 422 は、CSRF トークンが古い(別のタブでログインかログアウトをした)。開き直してトークンを取り直す
  if (response.status === 422 && errors === null) return reloadAndWait()

  throw new ApiError(response.status, errors ?? [])
}

export const apiClient = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
}

export function extractErrorMessages(error: unknown): string[] {
  if (error instanceof ApiError && error.messages.length > 0) return error.messages
  return [NETWORK_ERROR_MESSAGE]
}
