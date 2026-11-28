import { fireEvent, render, screen } from '@testing-library/react'
import { RemoveButton } from '../RemoveButton'

describe('RemoveButton', () => {
  it('書いた物が無ければ、確かめずにすぐ外す', () => {
    const onRemove = vi.fn()
    render(<RemoveButton name="部屋を掃除する" confirmMessage={null} disabled={false} onRemove={onRemove} />)

    fireEvent.click(screen.getByRole('button', { name: '「部屋を掃除する」を外す' }))

    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('書いた物があれば確かめの窓を出し、「外す」を押した時だけ外す', () => {
    const onRemove = vi.fn()
    render(<RemoveButton name="部屋を掃除する" confirmMessage="結果とメモも消えます。" disabled={false} onRemove={onRemove} />)

    fireEvent.click(screen.getByRole('button', { name: '「部屋を掃除する」を外す' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('結果とメモも消えます。')
    expect(onRemove).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: '外す' }))
    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  it('確かめの窓で「やめる」を押すと、外さない', () => {
    const onRemove = vi.fn()
    render(<RemoveButton name="部屋を掃除する" confirmMessage="結果とメモも消えます。" disabled={false} onRemove={onRemove} />)

    fireEvent.click(screen.getByRole('button', { name: '「部屋を掃除する」を外す' }))
    fireEvent.click(screen.getByRole('button', { name: 'やめる' }))

    expect(onRemove).not.toHaveBeenCalled()
  })
})
