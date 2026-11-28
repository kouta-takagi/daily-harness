import { todoGroupKeys, todoKeys } from '../queryKeys'

describe('todoKeys', () => {
  it('一覧と詳細は、どちらも全部のキーの下にある', () => {
    expect(todoKeys.lists().slice(0, 1)).toEqual(todoKeys.all)
    expect(todoKeys.detail(1).slice(0, 1)).toEqual(todoKeys.all)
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
