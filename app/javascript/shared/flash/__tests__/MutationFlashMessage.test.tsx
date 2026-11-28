import { fireEvent, render, screen } from '@testing-library/react'
import { ApiError } from '@/shared/api/client'
import { MutationFlashMessage } from '../MutationFlashMessage'

describe('MutationFlashMessage', () => {
  it('失敗していなければ、何も出さない', () => {
    render(<MutationFlashMessage isError={false} error={null} reset={() => {}} />)

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('失敗したら、サーバーの文言を帯で出す', () => {
    const error = new ApiError(422, ['メールアドレスかパスワードが違います'])
    render(<MutationFlashMessage isError error={error} reset={() => {}} />)

    expect(screen.getByRole('alert')).toHaveTextContent('メールアドレスかパスワードが違います')
  })

  it('閉じると reset を呼ぶ', () => {
    const reset = vi.fn()
    render(<MutationFlashMessage isError error={new ApiError(422, ['違います'])} reset={reset} />)

    fireEvent.click(screen.getByRole('button', { name: '閉じる' }))

    expect(reset).toHaveBeenCalledOnce()
  })
})
