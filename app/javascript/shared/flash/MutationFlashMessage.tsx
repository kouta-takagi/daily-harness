import { extractErrorMessages } from '@/shared/api/client'
import { FlashMessage } from './FlashMessage'

type Props = {
  isError: boolean
  error: unknown
  reset: () => void
}

// mutation の失敗を、フォームかページの上の帯で出す
export function MutationFlashMessage({ isError, error, reset }: Props) {
  if (!isError) return null
  return <FlashMessage messages={extractErrorMessages(error)} onClose={reset} />
}
