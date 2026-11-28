import { render } from '@testing-library/react'
import type { StrategyUsageRecord } from '../../lib/types'
import { StrategyRatingChart } from '../StrategyRatingChart'

// 古い順。11月1日から1日ずつ
const records = (count: number): StrategyUsageRecord[] =>
  Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    date: `2026-11-${String(index + 1).padStart(2, '0')}`,
    rating: 3,
    impression: '',
  }))

// 日付の行は読み上げから外しているので、棒の下の文字を並びのまま読む
const dateLabels = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('figure > div[aria-hidden="true"] > span')).map((label) => label.textContent)

describe('StrategyRatingChart', () => {
  it('棒が10本までは、棒ごとに日付を出す', () => {
    const { container } = render(<StrategyRatingChart records={records(10)} kind="laser" />)

    expect(dateLabels(container)).toEqual(['11/1', '11/2', '11/3', '11/4', '11/5', '11/6', '11/7', '11/8', '11/9', '11/10'])
  })

  it('棒が11本からは、最初と最後の日付だけを出す', () => {
    const { container } = render(<StrategyRatingChart records={records(11)} kind="laser" />)

    expect(dateLabels(container)).toEqual(['11/1', '11/11'])
  })
})
