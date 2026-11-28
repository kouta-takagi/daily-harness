import { z } from 'zod'

// 文字数と文言は、サーバーの model の検証と同じにする。上限を変えるときは model も直す
export const TODO_NAME_MAX = 100
export const TODO_GROUP_NAME_MAX = 20
export const PASTE_LINES_MAX = 200
// 200行 × 100文字に、改行と前後の空白の分を足した、貼り付ける文の長さの上限
export const PASTE_TEXT_MAX = 25_000

// 絵文字を2文字に数えないよう、文字の数で数える(サーバーと同じ数え方)
const charCount = (value: string) => Array.from(value).length

function nameSchema(label: string, max: number) {
  return z
    .string()
    .trim()
    .refine((value) => value.length > 0, `${label}を入力してください`)
    .refine((value) => charCount(value) <= max, `${label}は${max}文字以内で入力してください`)
}

export const todoNameSchema = nameSchema('名前', TODO_NAME_MAX)
export const todoGroupNameSchema = nameSchema('グループの名前', TODO_GROUP_NAME_MAX)

// グループの選択の欄は文字列で持ち、送るときに数にする
const todoGroupIdSchema = z.string().min(1, 'グループを選んでください')

export const todoFormSchema = z.object({
  name: todoNameSchema,
  todo_group_id: todoGroupIdSchema,
  routine: z.boolean(),
})

export type TodoFormValues = z.infer<typeof todoFormSchema>

export type PasteLine = { name: string; number: number }

// 行の番号は、空の行も数えた、貼り付けた文の何行目か
export function pasteLines(text: string): PasteLine[] {
  return text
    .split(/\r?\n/)
    .map((line, index) => ({ name: line.trim(), number: index + 1 }))
    .filter((line) => line.name.length > 0)
}

export const pasteSchema = z.object({
  text: z.string().superRefine((text, context) => {
    const lines = pasteLines(text)
    if (lines.length === 0) {
      context.addIssue({ code: 'custom', message: '貼り付ける文を入力してください' })
      return
    }
    if (lines.length > PASTE_LINES_MAX) {
      context.addIssue({ code: 'custom', message: `一度に貼り付けられるのは${PASTE_LINES_MAX}行までです` })
      return
    }
    // 欄の下には文言を1つしか出せないので、誤りの行を改行でつないで1つにする
    const messages = lines.flatMap((line) => {
      const result = todoNameSchema.safeParse(line.name)
      return result.success ? [] : [`${line.number}行目: ${result.error.issues[0].message}`]
    })
    if (messages.length > 0) context.addIssue({ code: 'custom', message: messages.join('\n') })
  }),
  todo_group_id: todoGroupIdSchema,
})

export type PasteFormValues = z.infer<typeof pasteSchema>
