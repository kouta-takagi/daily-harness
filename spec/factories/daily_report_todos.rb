FactoryBot.define do
  factory :daily_report_todo do
    daily_report
    todo { association :todo, user: daily_report.user }
    kind { :other }
    sequence(:position) { |n| n }

    trait :highlight do
      kind { :highlight }
      position { 0 }
    end
  end
end
