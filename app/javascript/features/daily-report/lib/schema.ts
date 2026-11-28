import { z } from 'zod'

// 文字数と文言は、サーバーの model の検証と同じにする。上限を変えるときは model も直す
export const MEMO_MAX = 200
export const IMPRESSION_MAX = 1_000
export const DIARY_MAX = 10_000
export const GRATITUDE_MAX = 1_000

// 絵文字を2文字に数えないよう、文字の数で数える(サーバーと同じ数え方)
const charCount = (value: string) => Array.from(value).length

// 前後の空白も改行も、書いたまま残す
function textSchema(label: string, max: number) {
  return z.string().refine((value) => charCount(value) <= max, `${label}は${max}文字以内で入力してください`)
}

export const memoSchema = textSchema('メモ', MEMO_MAX)
export const impressionSchema = textSchema('感想', IMPRESSION_MAX)
export const diarySchema = textSchema('日記', DIARY_MAX)
export const gratitudeSchema = textSchema('感謝', GRATITUDE_MAX)
