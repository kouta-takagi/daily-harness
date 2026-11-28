json.array! @todos do |todo|
  json.extract! todo, :id, :name, :routine, :todo_group_id, :archived_at
  json.done_on todo.last_done_on
end
