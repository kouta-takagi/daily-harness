import { screen } from '@testing-library/react'
import type { DailyReport, ReportStrategy } from '../../lib/types'
import { StrategiesSection } from '../StrategiesSection'
import { emptyReport, renderInReport } from './helpers'

const item = (id: number, name: string, useCount: number): ReportStrategy => ({
  id,
  rating: null,
  impression: '',
  strategy: { id, name, kind: 'laser', archived_at: null, use_count: useCount },
})

describe('StrategiesSection', () => {
  it('戦略の行に、過去の感想の件数を出し、戦略の詳細へ飛ぶ。初めてなら「初めて使う」と出す', () => {
    const report: DailyReport = { ...emptyReport, id: 1, strategies: [item(1, 'カフェで作業する', 6), item(2, '通知を切る', 0)] }
    renderInReport(<StrategiesSection report={report} />)

    expect(screen.getByRole('link', { name: '過去の感想 6件' })).toHaveAttribute('href', '/strategies/1')
    expect(screen.getByRole('link', { name: '初めて使う' })).toHaveAttribute('href', '/strategies/2')
  })
})
