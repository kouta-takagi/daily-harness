import { fireEvent, render, screen } from '@testing-library/react'
import { RatingPicker } from '../RatingPicker'

describe('RatingPicker', () => {
  it('評価が空なら「未評価」、あれば「4 / 5」と出す', () => {
    const { rerender } = render(<RatingPicker label="評価" value={null} tone="laser" disabled={false} onChange={() => {}} />)
    expect(screen.getByText('未評価')).toBeInTheDocument()

    rerender(<RatingPicker label="評価" value={4} tone="laser" disabled={false} onChange={() => {}} />)
    expect(screen.getByText('4 / 5')).toBeInTheDocument()
  })

  it('押した数を選び、同じ数をもう一度押すと空に戻す', () => {
    const onChange = vi.fn()
    render(<RatingPicker label="評価" value={4} tone="charge" disabled={false} onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: '評価 2' }))
    fireEvent.click(screen.getByRole('button', { name: '評価 4' }))

    expect(onChange).toHaveBeenNthCalledWith(1, 2)
    expect(onChange).toHaveBeenNthCalledWith(2, null)
  })
})
