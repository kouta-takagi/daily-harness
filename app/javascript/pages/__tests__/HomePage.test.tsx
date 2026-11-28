import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { HomePage } from '../HomePage'

describe('HomePage', () => {
  it('アプリの名前を見出しに出す', () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <HomePage />
      </QueryClientProvider>,
    )

    expect(screen.getByRole('heading', { name: 'daily-harness' })).toBeInTheDocument()
  })
})
