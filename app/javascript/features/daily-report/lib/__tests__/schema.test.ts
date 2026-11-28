import { diarySchema, gratitudeSchema, impressionSchema, memoSchema } from '../schema'

describe('文の欄の検証', () => {
  it.each([
    ['メモ', memoSchema, 200],
    ['感想', impressionSchema, 1_000],
    ['日記', diarySchema, 10_000],
    ['感謝', gratitudeSchema, 1_000],
  ] as const)('%sは%i文字まで通し、それを超えたら文言を返す', (label, schema, max) => {
    expect(schema.safeParse('あ'.repeat(max)).success).toBe(true)
    const result = schema.safeParse('あ'.repeat(max + 1))
    expect(result.success).toBe(false)
    expect(result.error?.issues[0].message).toBe(`${label}は${max}文字以内で入力してください`)
  })

  it('空、改行、前後の空白をそのまま通す', () => {
    expect(memoSchema.parse('')).toBe('')
    expect(diarySchema.parse(' 午前は\n集中できた ')).toBe(' 午前は\n集中できた ')
  })

  it('絵文字を1文字に数える', () => {
    expect(memoSchema.safeParse('😀'.repeat(200)).success).toBe(true)
  })
})
