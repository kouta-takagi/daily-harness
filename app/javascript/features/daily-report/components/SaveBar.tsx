import { Check } from 'lucide-react'
import { FlashMessage } from '@/shared/flash/FlashMessage'
import { Button } from '@/shared/ui/button'
import { useSaveStatus } from '../hooks/useSaveStatus'
import { formatSavedTime } from '@/shared/lib/dates'

type Props = {
  isCarrying: boolean
  onNextDay: () => void
}

// 下の帯。保存した時刻か失敗の帯と、「明日の計画を書く」。自動保存のたびに toast を出さず、ここに時刻を出す
export function SaveBar({ isCarrying, onNextDay }: Props) {
  const { savedAt, errors, dismiss } = useSaveStatus()

  return (
    <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[5] -mx-4 mt-4 flex flex-col gap-2.5 border-t bg-background/95 px-4 py-3 md:bottom-0 md:-mx-8 md:px-8">
      {errors && <FlashMessage messages={errors} onClose={dismiss} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span role="status" className="inline-flex items-center gap-2 text-[13px] text-muted-foreground">
          {savedAt && (
            <>
              <Check className="size-4 text-[#1e7f4a]" aria-hidden="true" />
              {formatSavedTime(savedAt)} に保存しました
            </>
          )}
        </span>
        <Button type="button" disabled={isCarrying} onClick={onNextDay} className="min-h-11 flex-1 rounded-[10px] px-[22px] text-[15px] font-bold md:flex-none">
          明日の計画を書く
        </Button>
      </div>
    </div>
  )
}
