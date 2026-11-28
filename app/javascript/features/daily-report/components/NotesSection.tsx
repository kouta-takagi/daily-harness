import { useId } from 'react'
import { useUpdateDailyReport } from '../hooks/useDailyReportMutations'
import { DIARY_MAX, GRATITUDE_MAX, diarySchema, gratitudeSchema } from '../lib/schema'
import type { DailyReport } from '../lib/types'
import { AutosaveText } from './AutosaveText'

// 日記と感謝。2つの欄は別々に送る(2台で別々に直しても、消し合わない)
export function NotesSection({ report }: { report: DailyReport }) {
  const diaryId = useId()
  const gratitudeId = useId()
  const updateDiary = useUpdateDailyReport(report.date)
  const updateGratitude = useUpdateDailyReport(report.date)

  return (
    <div className="grid gap-6 md:grid-cols-[repeat(auto-fit,minmax(280px,1fr))]">
      <section aria-labelledby={diaryId} className="flex flex-col gap-2.5">
        <h2 id={diaryId} className="text-base font-bold md:text-lg">
          日記
        </h2>
        <AutosaveText
          label="日記"
          value={report.diary}
          maxLength={DIARY_MAX}
          schema={diarySchema}
          multiline
          lined
          save={(diary) => updateDiary.mutateAsync({ diary })}
        />
      </section>
      <section aria-labelledby={gratitudeId} className="flex flex-col gap-2.5">
        <h2 id={gratitudeId} className="text-base font-bold md:text-lg">
          感謝
        </h2>
        <AutosaveText
          label="感謝"
          value={report.gratitude}
          maxLength={GRATITUDE_MAX}
          schema={gratitudeSchema}
          multiline
          lined
          save={(gratitude) => updateGratitude.mutateAsync({ gratitude })}
        />
      </section>
    </div>
  )
}
