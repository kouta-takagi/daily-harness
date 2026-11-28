import { strategyKeys } from '../queryKeys'

describe('strategyKeys', () => {
  it('一覧と詳細は、どちらも全部のキーの下にある', () => {
    expect(strategyKeys.lists().slice(0, 1)).toEqual(strategyKeys.all)
    expect(strategyKeys.detail(1).slice(0, 1)).toEqual(strategyKeys.all)
  })

  it('詳細は id ごとに分かれる', () => {
    expect(strategyKeys.detail(1)).not.toEqual(strategyKeys.detail(2))
  })
})
