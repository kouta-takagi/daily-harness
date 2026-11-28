json.extract! @daily_report, :id, :date, :diary, :gratitude

json.todos @daily_report.daily_report_todos.ordered.includes(:todo) do |item|
  json.extract! item, :id, :kind, :position, :result, :memo
  json.todo item.todo, :id, :name, :routine, :todo_group_id, :archived_at
end

strategy_items = @daily_report.daily_report_strategies.order(:id).includes(:strategy)
# 戦略の行の「過去の感想 N件」
usages = Strategy::Usage.index_by_strategy(strategy_items.map(&:strategy))
json.strategies strategy_items do |item|
  json.extract! item, :id, :rating, :impression
  json.strategy do
    json.extract! item.strategy, :id, :name, :kind, :archived_at
    json.use_count usages[item.strategy_id].use_count
  end
end

# 選ぶ一覧の上に出す「前回(…)やらなかった」
previous = @daily_report.previous
if previous
  json.previous do
    json.date previous.date
    json.todos previous.unfinished_todos, :id, :name, :routine, :todo_group_id, :archived_at
  end
else
  json.previous nil
end
