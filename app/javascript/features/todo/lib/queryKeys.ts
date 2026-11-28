export const todoKeys = {
  all: ['todos'] as const,
  lists: () => [...todoKeys.all, 'list'] as const,
  // 日報の項目の結果で完了が変わった時に、一覧と一緒に取り直す
  completedList: () => [...todoKeys.lists(), 'completed'] as const,
  details: () => [...todoKeys.all, 'detail'] as const,
  detail: (id: number) => [...todoKeys.details(), id] as const,
}

export const todoGroupKeys = {
  all: ['todo_groups'] as const,
}
