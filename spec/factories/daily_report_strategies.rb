FactoryBot.define do
  factory :daily_report_strategy do
    daily_report
    strategy { association :strategy, user: daily_report.user }
  end
end
