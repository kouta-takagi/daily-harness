import { z } from 'zod'

// 長さは確かめない。違うときはサーバーが、どちらが違うかを言わない文言で返す
export const signInSchema = z.object({
  email: z.string().trim().min(1, 'メールアドレスを入力してください'),
  password: z.string().min(1, 'パスワードを入力してください'),
})

export type SignInValues = z.infer<typeof signInSchema>
