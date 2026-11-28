import { useState } from 'react'
import { formatMonthDay } from '@/shared/lib/dates'
import type { CompletedTodo } from '@/features/todo'

type Props = {
  todos: CompletedTodo[]
}

// やりたいことの一覧の下の「完了したものを見る」。完了したものが無ければ出さない
export function CompletedTodos({ todos }: Props) {
  const [open, setOpen] = useState(false)
  if (todos.length === 0) return null

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="min-h-11 self-start text-sm font-medium text-link"
      >
        {open ? '完了したものを隠す' : `完了したものを見る(${todos.length}件)`}
      </button>
      {open && (
        <ul aria-label="完了したもの" className="overflow-hidden rounded-xl border bg-card text-muted-foreground">
          {todos.map((todo) => (
            <li
              key={todo.id}
              className="grid grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-3.5 border-t border-divider px-[18px] py-3.5 first:border-t-0"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="10" fill="#1e7f4a" />
                <path d="M7 12l3.5 3.5L17 9" fill="none" stroke="#ffffff" strokeWidth="2.5" />
              </svg>
              <span className="text-[15px] break-all line-through">{todo.name}</span>
              <span className="text-xs whitespace-nowrap">{formatMonthDay(todo.done_on)}にやった</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
