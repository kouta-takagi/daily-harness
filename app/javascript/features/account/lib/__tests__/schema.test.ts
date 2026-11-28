import { signInSchema } from '../schema'

const valid = { email: 'me@example.com', password: 'correct-horse-battery' }

function messagesOf(values: typeof valid) {
  const result = signInSchema.safeParse(values)
  return result.success ? [] : result.error.issues.map((issue) => issue.message)
}

describe('signInSchema', () => {
  it('メールアドレスとパスワードがあれば通す', () => {
    expect(messagesOf(valid)).toEqual([])
  })

  it('メールアドレスが空なら止める', () => {
    expect(messagesOf({ ...valid, email: '' })).toEqual(['メールアドレスを入力してください'])
  })

  it('メールアドレスが空白だけなら止める', () => {
    expect(messagesOf({ ...valid, email: '   ' })).toEqual(['メールアドレスを入力してください'])
  })

  it('パスワードが空なら止める', () => {
    expect(messagesOf({ ...valid, password: '' })).toEqual(['パスワードを入力してください'])
  })

  it('パスワードの長さは確かめない(違うことはサーバーが同じ文言で返す)', () => {
    expect(messagesOf({ ...valid, password: 'short' })).toEqual([])
  })
})
