import { fireEvent, render, screen } from '@testing-library/react'
import { ResultPicker } from '../ResultPicker'

describe('ResultPicker', () => {
  it('押してないものを押すと、その結果を選ぶ', () => {
    const onChange = vi.fn()
    render(<ResultPicker label="結果" value={null} disabled={false} onChange={onChange} />)

    fireEvent.click(screen.getByRole('button', { name: '一部' }))

    expect(onChange).toHaveBeenCalledWith('partial')
  })

  it('押してあるものをもう一度押すと、空に戻す', () => {
    const onChange = vi.fn()
    render(<ResultPicker label="結果" value="done" disabled={false} onChange={onChange} />)

    expect(screen.getByRole('button', { name: 'やった' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'やった' }))

    expect(onChange).toHaveBeenCalledWith(null)
  })
})
