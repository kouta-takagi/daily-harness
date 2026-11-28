import { z } from 'zod'

// 文字数と文言は、サーバーの model の検証と同じにする。上限を変えるときは model も直す
export const STRATEGY_NAME_MAX = 100
export const STRATEGY_MEMO_MAX = 10_000

// 絵文字を2文字に数えないよう、文字の数で数える(サーバーと同じ数え方)
const charCount = (value: string) => Array.from(value).length

export const strategyNameSchema = z
  .string()
  .trim()
  .refine((value) => value.length > 0, '名前を入力してください')
  .refine((value) => charCount(value) <= STRATEGY_NAME_MAX, `名前は${STRATEGY_NAME_MAX}文字以内で入力してください`)

// 戦略メモは前後の空白も改行も、書いたまま残す
export const strategyMemoSchema = z
  .string()
  .refine((value) => charCount(value) <= STRATEGY_MEMO_MAX, `戦略メモは${STRATEGY_MEMO_MAX}文字以内で入力してください`)

// 種類の欄は、選ぶまで空の文字列で持つ
const strategyKindSchema = z.enum(['laser', 'charge', '']).pipe(z.enum(['laser', 'charge'], { error: '種類を選んでください' }))

export const strategyFormSchema = z.object({
  name: strategyNameSchema,
  kind: strategyKindSchema,
})

export type StrategyFormInput = z.input<typeof strategyFormSchema>
export type StrategyFormValues = z.output<typeof strategyFormSchema>
