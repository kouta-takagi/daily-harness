import { fireEvent, render, screen } from '@testing-library/react'
import { z } from 'zod'
import { NameField } from '../NameField'

const schema = z.string().trim().min(1, '名前を入力してください')

function renderField(onSave = vi.fn()) {
  render(<NameField name="カフェで作業する" disabled={false} schema={schema} maxLength={100} onSave={onSave} />)
  return { onSave, field: () => screen.getByRole('textbox', { name: '名前' }) }
}

describe('NameField', () => {
  it('Enter で、前後の空白を除いた名前を保存し、欄も除いた値にする', () => {
    const { onSave, field } = renderField()

    fireEvent.change(field(), { target: { value: ' 図書館で作業する ' } })
    fireEvent.keyDown(field(), { key: 'Enter' })
    fireEvent.blur(field())

    expect(onSave).toHaveBeenCalledWith('図書館で作業する', expect.any(Function))
    expect(field()).toHaveValue('図書館で作業する')
  })

  it('渡した検証に落ちたら、保存せずに文言を出す', () => {
    const { onSave, field } = renderField()

    fireEvent.change(field(), { target: { value: '　' } })
    fireEvent.blur(field())

    expect(onSave).not.toHaveBeenCalled()
    expect(screen.getByText('名前を入力してください')).toBeInTheDocument()
  })

  it('保存に失敗した時に呼ぶと、欄を保存済みの名前に戻す', () => {
    const onSave = vi.fn((_name: string, revert: () => void) => revert())
    const { field } = renderField(onSave)

    fireEvent.change(field(), { target: { value: '図書館で作業する' } })
    fireEvent.blur(field())

    expect(field()).toHaveValue('カフェで作業する')
  })

  it('渡した上限を欄の maxLength にする', () => {
    const { field } = renderField()

    expect(field()).toHaveAttribute('maxLength', '100')
  })
})
