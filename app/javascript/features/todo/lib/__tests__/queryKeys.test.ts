import { todoGroupKeys, todoKeys } from '../queryKeys'

describe('todoKeys', () => {
  it('一覧と詳細は、どちらも全部のキーの下にある', () => {
    expect(todoKeys.lists().slice(0, 1)).toEqual(todoKeys.all)
    expect(todoKeys.detail(1).slice(0, 1)).toEqual(todoKeys.all)
  })

  it('完了したものの一覧は、一覧の下にあり、一覧そのものとは別のキー', () => {
    expect(todoKeys.completedList().slice(0, 2)).toEqual(todoKeys.lists())
    expect(todoKeys.completedList()).not.toEqual(todoKeys.lists())
  })

  it('詳細は id ごとに分かれる', () => {
    expect(todoKeys.detail(1)).not.toEqual(todoKeys.detail(2))
  })
})

describe('todoGroupKeys', () => {
  it('やりたいことのキーとぶつからない', () => {
    expect(todoGroupKeys.all[0]).not.toBe(todoKeys.all[0])
  })
})
