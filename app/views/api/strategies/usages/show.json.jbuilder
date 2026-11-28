json.extract! @strategy.usage, :use_count, :average_rating, :last_used_on

json.records @strategy.used_records do |record|
  json.extract! record, :id, :rating, :impression
  json.date record.daily_report.date
end
