import { render, screen } from '@testing-library/react'
import { HomePage } from '../HomePage'

describe('HomePage', () => {
  it('日報を見出しに出す', () => {
    render(<HomePage />)

    expect(screen.getByRole('heading', { name: '日報' })).toBeInTheDocument()
  })
})
