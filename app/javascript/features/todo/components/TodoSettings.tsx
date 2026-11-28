import { MutationFlashMessage } from '@/shared/flash/MutationFlashMessage'
import { NameField } from '@/shared/form/NameField'
import { Switch } from '@/shared/ui/switch'
import { useUpdateTodo } from '../hooks/useTodoMutations'
import { TODO_NAME_MAX, todoNameSchema } from '../lib/schema'
import type { Todo, TodoGroup } from '../lib/types'
import { TodoGroupSelect } from './TodoGroupSelect'

type Props = {
  todo: Todo
  groups: TodoGroup[]
}

// 詳細の設定。ボタンを押さずに、変えた項目だけを保存する
export function TodoSettings({ todo, groups }: Props) {
  const updateTodo = useUpdateTodo(todo.id)
  const readOnly = todo.archived_at !== null
  // 保存の返事が来るまでは、前の値から次の値を作ってしまうので、選び直せないようにする
  const saving = updateTodo.isPending

  return (
    <aside aria-label="設定" className="flex min-w-0 flex-[1_1_260px] flex-col gap-[18px] rounded-xl border bg-card p-5">
      <MutationFlashMessage isError={updateTodo.isError} error={updateTodo.error} reset={updateTodo.reset} />
      {/* 保存した名前が変わったら作り直し、欄の値を合わせる */}
      <NameField
        key={todo.name}
        name={todo.name}
        disabled={readOnly}
        schema={todoNameSchema}
        maxLength={TODO_NAME_MAX}
        onSave={(name, revert) => updateTodo.mutate({ name }, { onError: revert })}
      />
      <label className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
        グループ
        <TodoGroupSelect
          groups={groups}
          disabled={readOnly || saving}
          value={String(todo.todo_group_id)}
          onChange={(event) => updateTodo.mutate({ todo_group_id: Number(event.target.value) })}
          className="text-foreground"
        />
      </label>
      {/* 行のどこを押しても切り替わるよう、行ごとラベルにする */}
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-medium">ルーチン</span>
          <span className="text-xs text-muted-foreground">「やった」にしても一覧に残る</span>
        </div>
        <Switch
          aria-label="ルーチン"
          disabled={readOnly || saving}
          checked={todo.routine}
          onCheckedChange={(routine) => updateTodo.mutate({ routine })}
        />
      </label>
    </aside>
  )
}
