import type { ComponentProps } from 'react'
import { cn } from '@/shared/ui/cn'
import type { TodoGroup } from '../lib/types'

type Props = ComponentProps<'select'> & { groups: TodoGroup[] }

// グループを選ぶ欄。端末の選び方をそのまま使う
export function TodoGroupSelect({ groups, className, ...props }: Props) {
  return (
    <select
      className={cn(
        'h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50',
        className,
      )}
      {...props}
    >
      {groups.map((group) => (
        <option key={group.id} value={String(group.id)}>
          {group.name}
        </option>
      ))}
    </select>
  )
}
