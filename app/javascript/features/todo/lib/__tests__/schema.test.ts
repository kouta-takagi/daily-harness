import { pasteLines, pasteSchema, todoFormSchema, todoGroupNameSchema, todoNameSchema } from '../schema'

describe('todoNameSchema', () => {
  it('前後の空白を、全角の空白も含めて除く', () => {
    expect(todoNameSchema.parse('　部屋を掃除する ')).toBe('部屋を掃除する')
  })

  it('空白だけなら、サーバーと同じ文言で断る', () => {
    expect(todoNameSchema.safeParse('　').error?.issues[0].message).toBe('名前を入力してください')
  })

  it('100文字なら通す', () => {
    expect(todoNameSchema.safeParse('あ'.repeat(100)).success).toBe(true)
  })

  it('101文字なら、サーバーと同じ文言で断る', () => {
    expect(todoNameSchema.safeParse('あ'.repeat(101)).error?.issues[0].message).toBe('名前は100文字以内で入力してください')
  })

  it('絵文字を1文字に数える', () => {
    expect(todoNameSchema.safeParse('😀'.repeat(100)).success).toBe(true)
  })
})

describe('todoGroupNameSchema', () => {
  it('20文字なら通す', () => {
    expect(todoGroupNameSchema.safeParse('あ'.repeat(20)).success).toBe(true)
  })

  it('21文字なら、サーバーと同じ文言で断る', () => {
    expect(todoGroupNameSchema.safeParse('あ'.repeat(21)).error?.issues[0].message).toBe('グループの名前は20文字以内で入力してください')
  })

  it('空なら、サーバーと同じ文言で断る', () => {
    expect(todoGroupNameSchema.safeParse('').error?.issues[0].message).toBe('グループの名前を入力してください')
  })
})

describe('todoFormSchema', () => {
  it('グループが選ばれていなければ断る', () => {
    const result = todoFormSchema.safeParse({ name: '筋トレ', todo_group_id: '', routine: false })
    expect(result.error?.issues[0].message).toBe('グループを選んでください')
  })

  it('名前の前後の空白を除いて通す', () => {
    expect(todoFormSchema.parse({ name: ' 筋トレ ', todo_group_id: '2', routine: true })).toEqual({
      name: '筋トレ',
      todo_group_id: '2',
      routine: true,
    })
  })
})

describe('pasteLines', () => {
  it('空でない行を、前後の空白を除き、貼り付けた文の行の番号と一緒に返す', () => {
    expect(pasteLines('  部屋を掃除する\n\n- 英語の記事を読む\r\n　筋トレ　\n')).toEqual([
      { name: '部屋を掃除する', number: 1 },
      { name: '- 英語の記事を読む', number: 3 },
      { name: '筋トレ', number: 4 },
    ])
  })
})

describe('pasteSchema', () => {
  const parse = (text: string) => pasteSchema.safeParse({ text, todo_group_id: '1' })

  it('空でない行が無ければ、サーバーと同じ文言で断る', () => {
    expect(parse(' \n　').error?.issues[0].message).toBe('貼り付ける文を入力してください')
  })

  it('長すぎる行があれば、何行目かを入れた文言で断る', () => {
    expect(parse(`筋トレ\n\n${'あ'.repeat(101)}`).error?.issues[0].message).toBe('3行目: 名前は100文字以内で入力してください')
  })

  it('長すぎる行が2つあれば、両方の行を改行でつないだ文言で断る', () => {
    expect(parse(`${'あ'.repeat(101)}\n筋トレ\n${'い'.repeat(101)}`).error?.issues[0].message).toBe(
      '1行目: 名前は100文字以内で入力してください\n3行目: 名前は100文字以内で入力してください',
    )
  })

  it('200行なら通す', () => {
    expect(parse(Array.from({ length: 200 }, (_, i) => `行${i}`).join('\n')).success).toBe(true)
  })

  it('201行なら、サーバーと同じ文言で断る', () => {
    expect(parse(Array.from({ length: 201 }, (_, i) => `行${i}`).join('\n')).error?.issues[0].message).toBe(
      '一度に貼り付けられるのは200行までです',
    )
  })
})
