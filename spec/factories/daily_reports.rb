FactoryBot.define do
  factory :daily_report do
    user
    sequence(:date) { |n| Date.new(2026, 11, 1) + n }
  end
end
