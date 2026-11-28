json.array! @strategies do |strategy|
  json.extract! strategy, :id, :name, :kind, :archived_at
  json.extract! @usages[strategy.id], :use_count, :average_rating, :last_used_on
end
