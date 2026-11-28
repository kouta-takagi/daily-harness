import { fireEvent, screen, waitFor } from '@testing-library/react'
import { useSaveStatus } from '../../hooks/useSaveStatus'
import { diarySchema } from '../../lib/schema'
import { AutosaveText } from '../AutosaveText'
import { renderInReport } from './helpers'

function MoveButton({ onGo }: { onGo: () => void }) {
  const status = useSaveStatus()
  return (
    <button type="button" onClick={() => status.leave(onGo)}>
      別の日へ
    </button>
  )
}

function renderWith(save: (value: string) => Promise<unknown>, onGo: () => void) {
  renderInReport(
    <>
      <AutosaveText label="日記" value="" maxLength={10_000} schema={diarySchema} save={save} multiline />
      <MoveButton onGo={onGo} />
    </>,
  )
}

describe('SaveStatusProvider の、日付を移る前の確かめ', () => {
  it('保存できていない文があれば先に送り、送れたらそのまま移る', async () => {
    const save = vi.fn().mockResolvedValue({})
    const onGo = vi.fn()
    renderWith(save, onGo)

    fireEvent.change(screen.getByRole('textbox', { name: '日記' }), { target: { value: '集中できた' } })
    fireEvent.click(screen.getByRole('button', { name: '別の日へ' }))

    await waitFor(() => expect(onGo).toHaveBeenCalledTimes(1))
    expect(save).toHaveBeenCalledWith('集中できた')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('送り直しに失敗したら確かめの窓を出し、「とどまる」なら移らず、文も残す', async () => {
    const save = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    const onGo = vi.fn()
    renderWith(save, onGo)

    fireEvent.change(screen.getByRole('textbox', { name: '日記' }), { target: { value: '集中できた' } })
    fireEvent.click(screen.getByRole('button', { name: '別の日へ' }))

    expect(await screen.findByRole('dialog')).toHaveTextContent('保存できていない文があります')
    fireEvent.click(screen.getByRole('button', { name: 'とどまる' }))

    expect(onGo).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox', { name: '日記' })).toHaveValue('集中できた')
  })

  it('確かめの窓で「移る」を押すと移る', async () => {
    const onGo = vi.fn()
    renderWith(vi.fn().mockRejectedValue(new TypeError('Failed to fetch')), onGo)

    fireEvent.change(screen.getByRole('textbox', { name: '日記' }), { target: { value: '集中できた' } })
    fireEvent.click(screen.getByRole('button', { name: '別の日へ' }))
    fireEvent.click(await screen.findByRole('button', { name: '移る' }))

    expect(onGo).toHaveBeenCalledTimes(1)
  })

  it('保存できていない文が無ければ、何も送らずに移る', async () => {
    const save = vi.fn()
    const onGo = vi.fn()
    renderWith(save, onGo)

    fireEvent.click(screen.getByRole('button', { name: '別の日へ' }))

    await waitFor(() => expect(onGo).toHaveBeenCalledTimes(1))
    expect(save).not.toHaveBeenCalled()
  })
})
