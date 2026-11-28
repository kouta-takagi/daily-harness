import { strategyFormSchema, strategyMemoSchema, strategyNameSchema } from '../schema'

describe('strategyNameSchema', () => {
  it('前後の空白を、全角の空白も含めて除く', () => {
    expect(strategyNameSchema.parse('　カフェで作業する ')).toBe('カフェで作業する')
  })

  it('空白だけなら、サーバーと同じ文言で断る', () => {
    expect(strategyNameSchema.safeParse('　').error?.issues[0].message).toBe('名前を入力してください')
  })

  it('100文字なら通す', () => {
    expect(strategyNameSchema.safeParse('あ'.repeat(100)).success).toBe(true)
  })

  it('101文字なら、サーバーと同じ文言で断る', () => {
    expect(strategyNameSchema.safeParse('あ'.repeat(101)).error?.issues[0].message).toBe('名前は100文字以内で入力してください')
  })

  it('絵文字を1文字に数える', () => {
    expect(strategyNameSchema.safeParse('😀'.repeat(100)).success).toBe(true)
  })
})

describe('strategyMemoSchema', () => {
  it('改行と前後の空白をそのまま残す', () => {
    expect(strategyMemoSchema.parse(' コメダ\n\nスタバ ')).toBe(' コメダ\n\nスタバ ')
  })

  it('空でも通す', () => {
    expect(strategyMemoSchema.safeParse('').success).toBe(true)
  })

  it('10,000文字なら通す', () => {
    expect(strategyMemoSchema.safeParse('あ'.repeat(10_000)).success).toBe(true)
  })

  it('10,001文字なら、サーバーと同じ文言で断る', () => {
    expect(strategyMemoSchema.safeParse('あ'.repeat(10_001)).error?.issues[0].message).toBe(
      '戦略メモは10000文字以内で入力してください',
    )
  })

  it('絵文字を1文字に数える', () => {
    expect(strategyMemoSchema.safeParse('😀'.repeat(10_000)).success).toBe(true)
  })
})

describe('strategyFormSchema', () => {
  it('種類が選ばれていなければ、サーバーと同じ文言で断る', () => {
    const result = strategyFormSchema.safeParse({ name: '筋トレをする', kind: '' })
    expect(result.error?.issues[0].message).toBe('種類を選んでください')
  })

  it('名前の前後の空白を除いて通す', () => {
    expect(strategyFormSchema.parse({ name: ' 筋トレをする ', kind: 'charge' })).toEqual({ name: '筋トレをする', kind: 'charge' })
  })
})
