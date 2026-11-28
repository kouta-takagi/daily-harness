import { strategyKeys } from '../queryKeys'

describe('strategyKeys', () => {
  it('一覧と詳細は、どちらも全部のキーの下にある', () => {
    expect(strategyKeys.lists().slice(0, 1)).toEqual(strategyKeys.all)
    expect(strategyKeys.detail(1).slice(0, 1)).toEqual(strategyKeys.all)
  })

  it('詳細は id ごとに分かれる', () => {
    expect(strategyKeys.detail(1)).not.toEqual(strategyKeys.detail(2))
  })

  it('日報で使った記録は、全部のキーの下にあり、一覧と詳細の枝には入らない', () => {
    const usage = strategyKeys.usage(1)

    expect(usage.slice(0, 1)).toEqual(strategyKeys.all)
    expect(usage.slice(0, 2)).not.toEqual(strategyKeys.lists())
    expect(usage.slice(0, 2)).not.toEqual(strategyKeys.details())
    expect(usage).not.toEqual(strategyKeys.usage(2))
  })
})
