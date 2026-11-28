json.array! @daily_report_todos do |item|
  json.extract! item, :id, :result, :memo
  json.date item.daily_report.date
end
